import unittest

from agent.internal_model import PoissonModel, backtest, market_probabilities
from agent.surestake_pipeline import Fixture


def fixture(index, home="Alpha FC", away="Beta FC", hs=2, as_=1, status="FINISHED"):
    return Fixture(f"f:{index}", "Test League", home, away,
                   f"2025-01-{index:02d}T15:00:00Z", status, hs, as_)


class InternalModelTests(unittest.TestCase):
    def test_probabilities_are_bounded(self):
        probabilities = market_probabilities(1.5, 1.0)
        self.assertEqual({"O1.5", "BTTS_YES", "1X", "X2"}, set(probabilities))
        self.assertTrue(all(0 <= value <= 1 for value in probabilities.values()))

    def test_model_refuses_insufficient_history(self):
        model = PoissonModel()
        model.update(fixture(1))
        self.assertEqual({}, model.predict(fixture(2, status="TIMED", hs=None, as_=None)))

    def test_backtest_is_walk_forward(self):
        matches = []
        for index in range(1, 29):
            home = "Alpha FC" if index % 2 else "Beta FC"
            away = "Beta FC" if index % 2 else "Alpha FC"
            matches.append(fixture(index, home, away))
        report = backtest(matches)
        self.assertGreater(report["total_predictions"], 0)
        self.assertIn("O1.5", report["markets"])


if __name__ == "__main__":
    unittest.main()
