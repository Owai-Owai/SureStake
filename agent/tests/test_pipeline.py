import json
import sqlite3
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from agent.surestake_pipeline import (
    Fixture, LedgerStore, SourcePick, qualify_consensus, settle_market,
)


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.fixture = Fixture("football-data:1", "Premier League", "Arsenal FC", "Chelsea FC",
                               "2030-01-01T15:00:00Z", "TIMED")

    def pick(self, source, probability=.95):
        return SourcePick(source, "Arsenal", "Chelsea", "2030-01-01T15:00:00Z", "O1.5",
                          probability, "2029-12-31T12:00:00Z", 1.3)

    def test_requires_three_independent_sources(self):
        self.assertEqual([], qualify_consensus([self.fixture], [self.pick("a"), self.pick("b")]))
        self.assertEqual([], qualify_consensus(
            [self.fixture], [self.pick("a"), self.pick("b"), self.pick("c")]
        ))
        result = qualify_consensus([self.fixture], [self.pick("internal-model"), self.pick("b"), self.pick("c")])
        self.assertEqual(1, len(result))
        self.assertEqual(3, result[0]["source_count"])

    def test_rejects_post_kickoff_observation(self):
        late = SourcePick("c", "Arsenal", "Chelsea", "2030-01-01T15:00:00Z", "O1.5",
                          .9, "2030-01-01T15:01:00Z", 1.3)
        self.assertEqual([], qualify_consensus([self.fixture], [self.pick("internal-model"), self.pick("b"), late]))

    def test_market_settlement(self):
        self.assertEqual("Won", settle_market("O1.5", 1, 1))
        self.assertEqual("Lost", settle_market("BTTS_YES", 2, 0))
        self.assertEqual("Won", settle_market("1X", 0, 0))

    def test_published_predictions_are_immutable(self):
        with tempfile.TemporaryDirectory() as directory:
            store = LedgerStore(Path(directory) / "ledger.db")
            prediction = qualify_consensus(
                [self.fixture], [self.pick("internal-model"), self.pick("b"), self.pick("c")]
            )
            self.assertEqual(1, store.publish(prediction, datetime(2029, 12, 31, tzinfo=timezone.utc)))
            with self.assertRaises(sqlite3.IntegrityError):
                store.connection.execute("UPDATE predictions SET market='1X'")
            store.connection.close()


if __name__ == "__main__":
    unittest.main()
