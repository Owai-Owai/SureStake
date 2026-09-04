"""Auditable SureStake prediction pipeline.

This module never invents fixtures, probabilities, source votes, or results.
Prediction sources are JSON feeds supplied by configured providers; football-data.org
is used only for official fixture and result data.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sqlite3
import unicodedata
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable

UTC = timezone.utc
SUPPORTED_MARKETS = {"O1.5", "1X", "X2", "BTTS_YES"}


def parse_utc(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise ValueError(f"Timestamp must include a timezone: {value}")
    return parsed.astimezone(UTC)


def utc_text(value: datetime) -> str:
    return value.astimezone(UTC).isoformat().replace("+00:00", "Z")


def normalize_team(name: str) -> str:
    folded = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    words = re.sub(r"[^a-z0-9]+", " ", folded.lower()).split()
    noise = {"fc", "cf", "afc", "sc", "club", "the"}
    return " ".join(word for word in words if word not in noise)


@dataclass(frozen=True)
class Fixture:
    fixture_id: str
    competition: str
    home_team: str
    away_team: str
    kickoff_utc: str
    status: str
    home_score: int | None = None
    away_score: int | None = None


@dataclass(frozen=True)
class SourcePick:
    source: str
    home_team: str
    away_team: str
    kickoff_utc: str
    market: str
    probability: float
    observed_at: str
    decimal_odds: float | None = None

    @classmethod
    def from_dict(cls, item: dict, default_source: str | None = None) -> "SourcePick":
        pick = cls(
            source=str(item.get("source") or default_source or "").strip(),
            home_team=str(item["home_team"]).strip(),
            away_team=str(item["away_team"]).strip(),
            kickoff_utc=utc_text(parse_utc(item["kickoff_utc"])),
            market=str(item["market"]).upper(),
            probability=float(item["probability"]),
            observed_at=utc_text(parse_utc(item["observed_at"])),
            decimal_odds=float(item["decimal_odds"]) if item.get("decimal_odds") else None,
        )
        if not pick.source:
            raise ValueError("Prediction source is required")
        if pick.market not in SUPPORTED_MARKETS:
            raise ValueError(f"Unsupported market: {pick.market}")
        if not 0 < pick.probability < 1:
            raise ValueError("Probability must be strictly between 0 and 1")
        if pick.decimal_odds is not None and pick.decimal_odds <= 1:
            raise ValueError("Decimal odds must be greater than 1")
        return pick


class FootballDataClient:
    BASE_URL = "https://api.football-data.org/v4"

    def __init__(self, token: str):
        if not token:
            raise ValueError("FOOTBALL_DATA_API_KEY is required")
        self.token = token

    def matches(self, date_from: str, date_to: str) -> list[Fixture]:
        query = urllib.parse.urlencode({"dateFrom": date_from, "dateTo": date_to})
        request = urllib.request.Request(
            f"{self.BASE_URL}/matches?{query}",
            headers={"X-Auth-Token": self.token, "Accept": "application/json"},
        )
        with urllib.request.urlopen(request, timeout=20) as response:
            payload = json.loads(response.read().decode("utf-8"))
        return [self._fixture(item) for item in payload.get("matches", [])
                if item.get("homeTeam", {}).get("name") and item.get("awayTeam", {}).get("name")]

    def competition_matches(self, competition: str, season: int | None = None) -> list[Fixture]:
        query = urllib.parse.urlencode({"season": season}) if season else ""
        suffix = f"?{query}" if query else ""
        request = urllib.request.Request(
            f"{self.BASE_URL}/competitions/{competition}/matches{suffix}",
            headers={"X-Auth-Token": self.token, "Accept": "application/json"},
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8"))
        return [self._fixture(item) for item in payload.get("matches", [])
                if item.get("homeTeam", {}).get("name") and item.get("awayTeam", {}).get("name")]

    @staticmethod
    def _fixture(item: dict) -> Fixture:
        score = item.get("score", {}).get("fullTime", {})
        return Fixture(
            fixture_id=f"football-data:{item['id']}",
            competition=item.get("competition", {}).get("name", "Unknown"),
            home_team=item["homeTeam"]["name"],
            away_team=item["awayTeam"]["name"],
            kickoff_utc=utc_text(parse_utc(item["utcDate"])),
            status=item.get("status", "UNKNOWN"),
            home_score=score.get("home"),
            away_score=score.get("away"),
        )


def load_prediction_feeds(paths: Iterable[Path]) -> list[SourcePick]:
    picks: list[SourcePick] = []
    for path in paths:
        payload = json.loads(path.read_text(encoding="utf-8"))
        default_source = payload.get("source")
        for item in payload.get("predictions", []):
            picks.append(SourcePick.from_dict(item, default_source))
    return picks


def reconcile(pick: SourcePick, fixtures: Iterable[Fixture]) -> Fixture | None:
    pick_time = parse_utc(pick.kickoff_utc)
    candidates = [
        fixture
        for fixture in fixtures
        if normalize_team(fixture.home_team) == normalize_team(pick.home_team)
        and normalize_team(fixture.away_team) == normalize_team(pick.away_team)
        and abs(parse_utc(fixture.kickoff_utc) - pick_time) <= timedelta(hours=6)
    ]
    return min(candidates, key=lambda f: abs(parse_utc(f.kickoff_utc) - pick_time)) if candidates else None


def qualify_consensus(
    fixtures: list[Fixture], picks: list[SourcePick], minimum_sources: int = 3,
    minimum_probability: float = 0.92,
    required_sources: frozenset[str] = frozenset({"internal-model"}),
) -> list[dict]:
    grouped: dict[tuple[str, str], dict[str, SourcePick]] = {}
    fixture_map = {fixture.fixture_id: fixture for fixture in fixtures}
    for pick in picks:
        fixture = reconcile(pick, fixtures)
        if fixture is None or parse_utc(pick.observed_at) >= parse_utc(fixture.kickoff_utc):
            continue
        key = (fixture.fixture_id, pick.market)
        previous = grouped.setdefault(key, {}).get(pick.source)
        if previous is None or parse_utc(pick.observed_at) > parse_utc(previous.observed_at):
            grouped[key][pick.source] = pick

    qualified = []
    for (fixture_id, market), source_map in grouped.items():
        votes = list(source_map.values())
        probability = sum(v.probability for v in votes) / len(votes)
        if (
            len(votes) < minimum_sources
            or probability < minimum_probability
            or not required_sources.issubset(source_map)
        ):
            continue
        fixture = fixture_map[fixture_id]
        digest = hashlib.sha256(
            f"{fixture_id}|{market}|{'|'.join(sorted(source_map))}".encode()
        ).hexdigest()[:20]
        qualified.append({
            "prediction_id": digest,
            "fixture": asdict(fixture),
            "market": market,
            "consensus_probability": round(probability, 4),
            "source_count": len(votes),
            "sources": [asdict(v) for v in sorted(votes, key=lambda v: v.source)],
        })
    return qualified


class LedgerStore:
    def __init__(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.connection = sqlite3.connect(path)
        self.connection.row_factory = sqlite3.Row
        self._migrate()

    def _migrate(self) -> None:
        self.connection.executescript("""
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS predictions (
          prediction_id TEXT PRIMARY KEY, fixture_id TEXT NOT NULL, competition TEXT NOT NULL,
          home_team TEXT NOT NULL, away_team TEXT NOT NULL, kickoff_utc TEXT NOT NULL,
          market TEXT NOT NULL, consensus_probability REAL NOT NULL,
          source_count INTEGER NOT NULL, sources_json TEXT NOT NULL, published_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS settlements (
          prediction_id TEXT PRIMARY KEY REFERENCES predictions(prediction_id),
          result TEXT NOT NULL CHECK(result IN ('Won','Lost','Void')),
          home_score INTEGER, away_score INTEGER, settled_at TEXT NOT NULL
        );
        CREATE TRIGGER IF NOT EXISTS predictions_no_update BEFORE UPDATE ON predictions
        BEGIN SELECT RAISE(ABORT, 'published predictions are immutable'); END;
        CREATE TRIGGER IF NOT EXISTS predictions_no_delete BEFORE DELETE ON predictions
        BEGIN SELECT RAISE(ABORT, 'published predictions are immutable'); END;
        CREATE TRIGGER IF NOT EXISTS settlements_no_update BEFORE UPDATE ON settlements
        BEGIN SELECT RAISE(ABORT, 'settlements are immutable'); END;
        CREATE TRIGGER IF NOT EXISTS settlements_no_delete BEFORE DELETE ON settlements
        BEGIN SELECT RAISE(ABORT, 'settlements are immutable'); END;
        """)

    def publish(self, predictions: list[dict], now: datetime | None = None) -> int:
        published_at = now or datetime.now(UTC)
        inserted = 0
        for prediction in predictions:
            fixture = prediction["fixture"]
            if published_at >= parse_utc(fixture["kickoff_utc"]):
                continue
            cursor = self.connection.execute(
                """INSERT OR IGNORE INTO predictions VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                (prediction["prediction_id"], fixture["fixture_id"], fixture["competition"],
                 fixture["home_team"], fixture["away_team"], fixture["kickoff_utc"],
                 prediction["market"], prediction["consensus_probability"],
                 prediction["source_count"], json.dumps(prediction["sources"], sort_keys=True),
                 utc_text(published_at)),
            )
            inserted += cursor.rowcount
        self.connection.commit()
        return inserted

    def settle(self, fixtures: list[Fixture], now: datetime | None = None) -> int:
        fixture_map = {fixture.fixture_id: fixture for fixture in fixtures if fixture.status == "FINISHED"}
        settled_at = utc_text(now or datetime.now(UTC))
        inserted = 0
        rows = self.connection.execute(
            "SELECT * FROM predictions WHERE prediction_id NOT IN (SELECT prediction_id FROM settlements)"
        ).fetchall()
        for row in rows:
            fixture = fixture_map.get(row["fixture_id"])
            if fixture is None or fixture.home_score is None or fixture.away_score is None:
                continue
            result = settle_market(row["market"], fixture.home_score, fixture.away_score)
            cursor = self.connection.execute(
                "INSERT OR IGNORE INTO settlements VALUES (?,?,?,?,?)",
                (row["prediction_id"], result, fixture.home_score, fixture.away_score, settled_at),
            )
            inserted += cursor.rowcount
        self.connection.commit()
        return inserted

    def earliest_unsettled_date(self) -> str | None:
        row = self.connection.execute("""
          SELECT MIN(substr(kickoff_utc, 1, 10)) AS kickoff_date
          FROM predictions
          WHERE prediction_id NOT IN (SELECT prediction_id FROM settlements)
        """).fetchone()
        return row["kickoff_date"] if row and row["kickoff_date"] else None

    def export(self, destination: Path) -> None:
        rows = self.connection.execute("""
          SELECT p.*, s.result, s.home_score, s.away_score, s.settled_at
          FROM predictions p LEFT JOIN settlements s USING(prediction_id)
          ORDER BY p.kickoff_utc
        """).fetchall()
        settled = [row for row in rows if row["result"] in ("Won", "Lost")]
        wins = sum(row["result"] == "Won" for row in settled)
        payload = {
            "generated_at": utc_text(datetime.now(UTC)),
            "provenance": "verified-pipeline",
            "performance": {"won": wins, "settled": len(settled),
                            "accuracy": round(wins / len(settled), 4) if settled else None},
            "predictions": [dict(row) | {"sources": json.loads(row["sources_json"])} for row in rows],
        }
        for item in payload["predictions"]:
            item.pop("sources_json", None)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def settle_market(market: str, home: int, away: int) -> str:
    if market == "O1.5":
        return "Won" if home + away >= 2 else "Lost"
    if market == "BTTS_YES":
        return "Won" if home > 0 and away > 0 else "Lost"
    if market == "1X":
        return "Won" if home >= away else "Lost"
    if market == "X2":
        return "Won" if away >= home else "Lost"
    return "Void"


def load_local_environment(path: Path) -> None:
    """Load simple KEY=VALUE entries without logging or overwriting process secrets."""
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("'\""))


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the SureStake verified pipeline")
    parser.add_argument("--feeds", nargs="*", type=Path, default=[])
    parser.add_argument("--database", type=Path, default=Path("data/surestake.db"))
    parser.add_argument("--output", type=Path, default=Path("public/predictions.json"))
    parser.add_argument("--fixtures-output", type=Path, default=Path("public/fixtures.json"))
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--train-internal", action="store_true")
    parser.add_argument("--competitions", default="PL,PD,BL1,SA,FL1,DED,PPL")
    parser.add_argument("--season", type=int)
    parser.add_argument("--model-report", type=Path, default=Path("data/model-report.json"))
    parser.add_argument("--shadow-output", type=Path, default=Path("public/model-shadow.json"))
    args = parser.parse_args()
    load_local_environment(Path(__file__).with_name(".env"))
    today = datetime.now(UTC).date()
    store = LedgerStore(args.database)
    earliest = store.earliest_unsettled_date()
    date_from = min(today.isoformat(), earliest) if earliest else today.isoformat()
    client = FootballDataClient(os.getenv("FOOTBALL_DATA_API_KEY", ""))
    fixtures = client.matches(date_from, (today + timedelta(days=args.days)).isoformat())
    args.fixtures_output.parent.mkdir(parents=True, exist_ok=True)
    args.fixtures_output.write_text(json.dumps({
        "generated_at": utc_text(datetime.now(UTC)),
        "provider": "football-data.org",
        "fixtures": [asdict(fixture) for fixture in fixtures],
    }, indent=2), encoding="utf-8")
    picks = load_prediction_feeds(args.feeds)
    if args.train_internal:
        from agent.internal_model import backtest, train_and_predict
        history = []
        for competition in (value.strip() for value in args.competitions.split(",")):
            if competition:
                history.extend(client.competition_matches(competition, args.season))
        report = backtest(history)
        args.model_report.parent.mkdir(parents=True, exist_ok=True)
        args.model_report.write_text(json.dumps(report, indent=2), encoding="utf-8")
        internal_picks = train_and_predict(history, fixtures)
        picks.extend(internal_picks)
        args.shadow_output.parent.mkdir(parents=True, exist_ok=True)
        args.shadow_output.write_text(json.dumps({
            "generated_at": utc_text(datetime.now(UTC)),
            "model": "poisson-baseline-v1",
            "predictions": [asdict(pick) for pick in internal_picks],
        }, indent=2), encoding="utf-8")
    qualified = qualify_consensus(fixtures, picks)
    published = store.publish(qualified)
    settled = store.settle(fixtures)
    store.export(args.output)
    print(json.dumps({"fixtures": len(fixtures), "qualified": len(qualified),
                      "published": published, "settled": settled}))


if __name__ == "__main__":
    main()
