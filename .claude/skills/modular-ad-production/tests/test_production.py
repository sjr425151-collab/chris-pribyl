import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "scripts"))

import compat  # noqa: E402
import ledger  # noqa: E402
import validate_brief  # noqa: E402

TEMPLATE = HERE.parent / "templates" / "campaign_brief.template.json"


def brief():
    b = json.loads(TEMPLATE.read_text())
    b["offer"]["verified_capabilities"] = [{"id": "web_forms", "evidence": "doc"}]
    b["offer"]["unverified_capabilities"] = [{"id": "ai_calls", "note": "unconfirmed"}]
    b["offer"]["primary_action"] = {"label": "book", "status": "verified"}
    b["offer"]["follow_up_process"] = {"description": "call back", "status": "verified"}
    return b


def hook(i, mech="PR", aw=2, problem="P1", meats=("M-001",), exit_state="H_out_a", beat="b_hook", caps=()):
    return {"id": f"H-{i:03d}", "type": "hook", "title": f"hook {i}", "format": "faceless",
            "capabilities_depicted": list(caps), "claims": [], "evidence": ["hypothesis"],
            "style_version": "SV-TEST", "status": "draft", "awareness": aw, "mechanism": mech,
            "first_frame": "single focal object centred, high contrast", "intended_response": "that is me",
            "compatible_meats": list(meats), "exit_state": exit_state, "depicts_beat": beat, "problem": problem}


def meat(i=1, rng=(1, 4), entry=("H_out_a",), opening="b_open", caps=("web_forms",)):
    return {"id": f"M-{i:03d}", "type": "meat", "title": f"meat {i}", "format": "demonstration",
            "capabilities_depicted": list(caps), "claims": [], "evidence": ["hypothesis"],
            "style_version": "SV-TEST", "status": "draft", "awareness_range": list(rng),
            "entry_states": list(entry), "exit_state": "M_out_system_resolved", "opening_beat": opening,
            "beats": [{"id": "1", "action": "a", "purpose": "attention"}, {"id": "2", "action": "b", "purpose": "value"}],
            "persuasion": {"problem": "p", "desired_outcome": "o", "value_proposition": "v", "objections": [],
                           "perceived_risk": "r", "perceived_effort": "e", "intended_action": "i"}}


def cta(i=1, rng=(1, 5)):
    return {"id": f"CTA-{i:03d}", "type": "cta", "title": f"cta {i}", "format": "faceless",
            "capabilities_depicted": [], "claims": [], "evidence": ["hypothesis"], "style_version": "SV-TEST",
            "status": "draft", "awareness_range": list(rng), "entry_states": ["M_out_system_resolved"],
            "action": "book", "why": "w", "when": "now", "ease": "two taps", "next": "a call"}


class BriefTests(unittest.TestCase):
    def test_template_is_valid(self):
        errors, warnings = validate_brief.check(json.loads(TEMPLATE.read_text()))
        self.assertEqual(errors, [])
        self.assertTrue(any("logo" in w for w in warnings))

    def test_missing_section_invalid(self):
        b = brief(); del b["offer"]
        errors, _ = validate_brief.check(b)
        self.assertTrue(errors)

    def test_spend_outside_budget_rejected(self):
        b = brief(); b["authorization"]["allow_spend_outside_budget"] = True
        errors, _ = validate_brief.check(b)
        self.assertTrue(errors)

    def test_capability_in_both_lists_rejected(self):
        b = brief(); b["offer"]["unverified_capabilities"].append({"id": "web_forms", "note": "x"})
        errors, _ = validate_brief.check(b)
        self.assertTrue(any("both" in e for e in errors))


class CompatTests(unittest.TestCase):
    def setUp(self):
        self.b = brief()
        self.b["production"]["style_version"] = "SV-TEST"

    def test_compatible_and_publishable(self):
        rows = compat.matrix([hook(1), meat(), cta()], self.b)
        self.assertEqual(len(rows), 1)
        self.assertTrue(rows[0]["compatible"])
        self.assertTrue(rows[0]["publishable"])

    def test_unverified_capability_is_concept_only(self):
        rows = compat.matrix([hook(1, caps=("ai_calls",)), meat(), cta()], self.b)
        self.assertEqual(rows[0]["status"], "concept_only")

    def test_awareness_mismatch(self):
        rows = compat.matrix([hook(1, aw=5), meat(rng=(1, 3)), cta()], self.b)
        self.assertIn("awareness:hook-meat", rows[0]["issues"])

    def test_continuity_mismatch(self):
        rows = compat.matrix([hook(1, exit_state="H_out_z"), meat(), cta()], self.b)
        self.assertIn("continuity:hook-meat", rows[0]["issues"])

    def test_repetitive_beat(self):
        rows = compat.matrix([hook(1, beat="b_open"), meat(opening="b_open"), cta()], self.b)
        self.assertIn("repetitive", rows[0]["issues"])

    def test_undifferentiated_hooks_flagged(self):
        res = compat.validate([hook(1), hook(2), meat(), cta()], self.b)
        self.assertFalse(res["valid"])
        self.assertTrue(any("undifferentiated" in e for e in res["errors"]))

    def test_undeclared_capability_flagged(self):
        res = compat.validate([hook(1, caps=("teleport",)), meat(), cta()], self.b)
        self.assertTrue(any("not declared" in e for e in res["errors"]))

    def test_cta_unverified_action_is_concept_only(self):
        rows = compat.matrix([hook(1), meat(), cta()], self.b | {"offer": {**self.b["offer"], "primary_action": {"label": "x", "status": "unverified"}}})
        self.assertEqual(rows[0]["status"], "concept_only")

    def test_pending_placeholder_is_concept_only(self):
        c = cta(); c["next"] = "[PENDING FOUNDER: follow-up]"
        rows = compat.matrix([hook(1), meat(), c], self.b)
        self.assertEqual(rows[0]["status"], "concept_only")

    def test_external_research_source_requires_ref(self):
        h = hook(1); h["research_source"] = "ad_library"
        res = compat.validate([h, meat(), cta()], self.b)
        self.assertTrue(any("research_ref" in e for e in res["errors"]))
        h["research_ref"] = "Meta Ad Library id 123456789"
        self.assertFalse(any("research_ref" in e for e in compat.validate([h, meat(), cta()], self.b)["errors"]))

    def test_plan_prefers_diversity(self):
        mods = [hook(1, "PR", 2, "P1"), hook(2, "PR", 2, "P2"), hook(3, "OF", 3, "P3"), meat(), cta()]
        p = compat.plan(mods, self.b, 2, 10)
        mechs = {next(m for m in mods if m["id"] == s["hook"])["mechanism"] for s in p["selection"]}
        self.assertEqual(mechs, {"PR", "OF"})
        self.assertEqual(p["estimated_credits"], 20)


class LedgerTests(unittest.TestCase):
    def test_add_and_summary_with_stop_rules(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "l.jsonl"
            for i in range(4):
                ledger.add(path, {"job_id": f"j{i}", "model": "m", "asset_id": "a", "credits": 2,
                                  "output_path": "x", "prompt_version": "p"})
            self.assertEqual(ledger.summary(path, 10)["state"], "REVIEW: 80% of budget reached")
            self.assertEqual(ledger.summary(path, 8)["state"], "STOP: budget exhausted")
            d = ledger.decide(path, "j1", "rejected", "artifact")
            self.assertEqual(d["decision_history"][0]["decision"], "review")
            self.assertEqual(ledger.summary(path, 10)["by_decision"]["rejected"], 1)
            with self.assertRaises(ValueError):
                ledger.add(path, {"job_id": "j0", "model": "m", "asset_id": "a", "credits": 2,
                                  "output_path": "x", "prompt_version": "p"})


if __name__ == "__main__":
    unittest.main()
