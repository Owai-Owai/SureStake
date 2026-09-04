"""Leakage-safe Poisson baseline and backtesting for SureStake markets."""

from __future__ import annotations

import math
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Iterable

from agent.surestake_pipeline import Fixture, SourcePick, parse_utc, utc_text


@dataclass
class TeamRecord:
    home_games: float = 0
    away_games: float = 0
    home_for: float = 0
    home_against: float = 0
    away_for: float = 0
    away_against: float = 0


def poisson_pmf(goals: int, expected: float) -> float:
    return math.exp(-expected) * expected ** goals / math.factorial(goals)


def market_probabilities(home_expected: float, away_expected: float) -> dict[str, float]:
    home = [poisson_pmf(i, home_expected) for i in range(11)]
    away = [poisson_pmf(i, away_expected) for i in range(11)]
    home_win = sum(home[i] * away[j] for i in range(11) for j in range(11) if i > j)
    draw = sum(home[i] * away[i] for i in range(11))
    away_win = sum(home[i] * away[j] for i in range(11) for j in range(11) if i < j)
    return {
        "O1.5": 1 - math.exp(-(home_expected + away_expected)) * (1 + home_expected + away_expected),
        "BTTS_YES": (1 - math.exp(-home_expected)) * (1 - math.exp(-away_expected)),
        "1X": home_win + draw,
        "X2": away_win + draw,
    }


class PoissonModel:
    """Competition-aware goal model with shrinkage toward league averages."""

    def __init__(self, prior_games: float = 5.0):
        self.prior_games = prior_games
        self.records: dict[tuple[str, str], TeamRecord] = defaultdict(TeamRecord)
        self.leagues: dict[str, list[float]] = defaultdict(lambda: [0, 0, 0])

    def update(self, fixture: Fixture) -> None:
        if fixture.home_score is None or fixture.away_score is None:
            return
        home = self.records[(fixture.competition, fixture.home_team)]
        away = self.records[(fixture.competition, fixture.away_team)]
        home.home_games += 1
        home.home_for += fixture.home_score
        home.home_against += fixture.away_score
        away.away_games += 1
        away.away_for += fixture.away_score
        away.away_against += fixture.home_score
        league = self.leagues[fixture.competition]
        league[0] += 1
        league[1] += fixture.home_score
        league[2] += fixture.away_score

    def expected_goals(self, fixture: Fixture) -> tuple[float, float] | None:
        games, home_goals, away_goals = self.leagues[fixture.competition]
        if games < 20:
            return None
        league_home = home_goals / games
        league_away = away_goals / games
        home = self.records[(fixture.competition, fixture.home_team)]
        away = self.records[(fixture.competition, fixture.away_team)]
        if home.home_games < 3 or away.away_games < 3:
            return None

        def smooth(total: float, count: float, prior: float) -> float:
            return (total + self.prior_games * prior) / (count + self.prior_games)

        home_attack = smooth(home.home_for, home.home_games, league_home) / league_home
        away_defence = smooth(away.away_against, away.away_games, league_home) / league_home
        away_attack = smooth(away.away_for, away.away_games, league_away) / league_away
        home_defence = smooth(home.home_against, home.home_games, league_away) / league_away
        return (
            max(0.15, min(4.5, league_home * home_attack * away_defence)),
            max(0.15, min(4.5, league_away * away_attack * home_defence)),
        )

    def predict(self, fixture: Fixture) -> dict[str, float]:
        expected = self.expected_goals(fixture)
        return market_probabilities(*expected) if expected else {}


def outcome(market: str, fixture: Fixture) -> int:
    home, away = fixture.home_score, fixture.away_score
    if home is None or away is None:
        raise ValueError("Cannot score an unfinished fixture")
    return int({
        "O1.5": home + away >= 2,
        "BTTS_YES": home > 0 and away > 0,
        "1X": home >= away,
        "X2": away >= home,
    }[market])


def backtest(fixtures: Iterable[Fixture]) -> dict:
    """Walk forward chronologically so no match can train its own prediction."""
    model = PoissonModel()
    observations: dict[str, list[tuple[float, int]]] = defaultdict(list)
    ordered = sorted(
        (f for f in fixtures if f.status == "FINISHED" and f.home_score is not None),
        key=lambda f: parse_utc(f.kickoff_utc),
    )
    for fixture in ordered:
        for market, probability in model.predict(fixture).items():
            observations[market].append((probability, outcome(market, fixture)))
        model.update(fixture)

    report = {"markets": {}, "total_predictions": 0}
    for market, values in observations.items():
        n = len(values)
        brier = sum((p - y) ** 2 for p, y in values) / n
        log_loss = -sum(y * math.log(max(p, 1e-12)) + (1-y) * math.log(max(1-p, 1e-12)) for p, y in values) / n
        bins = []
        for lower in (0.5, 0.6, 0.7, 0.8, 0.9):
            bucket = [(p, y) for p, y in values if lower <= p < lower + .1]
            if bucket:
                bins.append({"range": f"{lower:.1f}-{lower+.1:.1f}", "count": len(bucket),
                             "mean_probability": round(sum(p for p, _ in bucket)/len(bucket), 4),
                             "win_rate": round(sum(y for _, y in bucket)/len(bucket), 4)})
        report["markets"][market] = {"count": n, "brier": round(brier, 5),
                                      "log_loss": round(log_loss, 5), "calibration_bins": bins}
        report["total_predictions"] += n
    return report


def train_and_predict(history: Iterable[Fixture], upcoming: Iterable[Fixture], observed_at: datetime | None = None) -> list[SourcePick]:
    model = PoissonModel()
    for fixture in sorted(history, key=lambda f: parse_utc(f.kickoff_utc)):
        model.update(fixture)
    timestamp = observed_at or datetime.now(timezone.utc)
    picks = []
    for fixture in upcoming:
        if timestamp >= parse_utc(fixture.kickoff_utc):
            continue
        for market, probability in model.predict(fixture).items():
            picks.append(SourcePick("internal-model", fixture.home_team, fixture.away_team,
                                    fixture.kickoff_utc, market, probability, utc_text(timestamp)))
    return picks
