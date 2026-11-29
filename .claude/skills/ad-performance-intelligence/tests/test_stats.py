import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import ab_stats  # noqa: E402


class StatsTests(unittest.TestCase):
    def test_wilson_known_value(self):
        lo, hi = ab_stats.wilson(10, 100)
        self.assertAlmostEqual(lo, 0.0552, places=3)
        self.assertAlmostEqual(hi, 0.1744, places=3)

    def test_sample_size_reasonable(self):
        n = ab_stats.sample_size(0.10, 0.20)  # 10% -> 12%
        self.assertTrue(3800 <= n <= 3900, n)

    def test_mde_inverts_sample_size(self):
        n = ab_stats.sample_size(0.02, 0.25)
        self.assertAlmostEqual(ab_stats.mde(0.02, n), 0.25, places=2)

    def test_holm(self):
        r = ab_stats.holm({"a": 0.01, "b": 0.04, "c": 0.03}, 0.05)
        self.assertEqual(r, {"a": True, "c": False, "b": False})

    def test_underpowered_refuses_winner(self):
        rows = [{"arm": "ctl", "k": 10, "n": 500}, {"arm": "t1", "k": 25, "n": 500}]
        r = ab_stats.compare(rows, "ctl", 0.05, True, 0.02, 0.25)
        self.assertTrue(r["decision"].startswith("NO_DECISION"))

    def test_observational_label(self):
        rows = [{"arm": "ctl", "k": 200, "n": 10000}, {"arm": "t1", "k": 320, "n": 10000}]
        r = ab_stats.compare(rows, "ctl", 0.05, False, None, None)
        self.assertTrue(r["decision"].startswith("OBSERVATIONAL"))


if __name__ == "__main__":
    unittest.main()
