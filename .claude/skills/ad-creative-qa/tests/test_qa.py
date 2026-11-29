import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import qa_score  # noqa: E402


def full(score=5):
    return ({k: {"score": score} for k in qa_score.PRODUCTION}, {k: {"score": score} for k in qa_score.STRATEGIC})


class QATests(unittest.TestCase):
    def test_perfect_pass(self):
        p, s = full()
        self.assertEqual(qa_score.score({"production": p, "strategic": s, "stage": "final"})["verdict"], "PASS")

    def test_critical_failure_overrides_score(self):
        p, s = full()
        r = qa_score.score({"production": p, "strategic": s, "critical_failures": ["CF01"]})
        self.assertEqual(r["verdict"], "FAIL")

    def test_partial_rescales_and_labels(self):
        p, s = full()
        p["audio"] = None
        r = qa_score.score({"production": p, "strategic": s, "stage": "master_frame"})
        self.assertEqual(r["production"]["score"], 100.0)
        self.assertEqual(r["verdict"], "PASS_PARTIAL")

    def test_below_threshold_revise(self):
        p, s = full()
        s["hook"] = {"score": 3, "note": "weak"}
        r = qa_score.score({"production": p, "strategic": s})
        self.assertEqual(r["strategic"]["score"], 94.0)
        self.assertEqual(r["verdict"], "REVISE")
        self.assertEqual(r["strategic"]["gaps"][0]["criterion"], "hook")

    def test_prompt_only_not_reviewable(self):
        p, s = full()
        self.assertEqual(qa_score.score({"production": p, "strategic": s, "stage": "prompt_only"})["verdict"], "NOT_REVIEWABLE")

    def test_rejects_unknown_codes(self):
        with self.assertRaises(ValueError):
            qa_score.score({"production": {}, "strategic": {}, "critical_failures": ["CF99"]})


if __name__ == "__main__":
    unittest.main()
