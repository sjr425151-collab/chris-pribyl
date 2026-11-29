#!/usr/bin/env python3
"""Score a QA scorecard against the dual rubrics.

Usage: qa_score.py SCORECARD.json [SCORECARD2.json ...] [--threshold 95]
"""
from __future__ import annotations

import argparse
import json
import sys

PRODUCTION = {"animation": 15, "clarity": 15, "consistency": 10, "brand": 10, "technical": 10,
              "audio": 5, "editing": 10, "continuity": 10, "accessibility": 5, "compliance": 10}
STRATEGIC = {"relevance": 10, "hook": 15, "awareness": 10, "value": 15, "retention": 10,
             "persuasion": 10, "narrative": 10, "offer": 5, "cta": 10, "evidence": 5}
CRITICAL = {f"CF{i:02d}" for i in range(1, 12)}
assert sum(PRODUCTION.values()) == 100 and sum(STRATEGIC.values()) == 100


def rubric_total(section: dict, weights: dict) -> dict:
    earned = possible = 0.0
    missing, gaps = [], []
    for key, w in weights.items():
        item = section.get(key)
        if item is None:
            missing.append(key)
            continue
        s = item["score"] if isinstance(item, dict) else item
        if not 0 <= s <= 5:
            raise ValueError(f"{key}: score {s} outside 0-5")
        earned += w * s / 5
        possible += w
        if s < 5:
            gaps.append({"criterion": key, "lost_points": round(w * (5 - s) / 5, 2),
                         "note": item.get("note", "") if isinstance(item, dict) else ""})
    unknown = set(section) - set(weights)
    if unknown:
        raise ValueError(f"unknown criteria: {sorted(unknown)}")
    scaled = round(100 * earned / possible, 1) if possible else 0.0
    return {"score": scaled, "raw_points": round(earned, 2), "assessable_points": possible,
            "partial": bool(missing), "not_assessable": missing,
            "gaps": sorted(gaps, key=lambda g: -g["lost_points"])}


def score(card: dict, threshold: float = 95) -> dict:
    prod = rubric_total(card.get("production", {}), PRODUCTION)
    strat = rubric_total(card.get("strategic", {}), STRATEGIC)
    cfs = card.get("critical_failures", [])
    bad = [c for c in cfs if c not in CRITICAL]
    if bad:
        raise ValueError(f"unknown critical failure codes: {bad}")
    if card.get("stage") == "prompt_only":
        verdict = "NOT_REVIEWABLE"
    elif cfs:
        verdict = "FAIL"
    elif prod["score"] >= threshold and strat["score"] >= threshold:
        verdict = "PASS_PARTIAL" if (prod["partial"] or strat["partial"]) else "PASS"
    else:
        verdict = "REVISE"
    return {"asset_id": card.get("asset_id"), "stage": card.get("stage"), "reviewer": card.get("reviewer"),
            "verdict": verdict, "threshold": threshold, "production": prod, "strategic": strat,
            "critical_failures": cfs, "defects": card.get("defects", []),
            "disclaimer": "Internal production acceptance only; not a prediction of ad performance."}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("cards", nargs="+")
    ap.add_argument("--threshold", type=float, default=95)
    a = ap.parse_args(argv)
    out = []
    for p in a.cards:
        with open(p, encoding="utf-8") as fh:
            data = json.load(fh)
        for card in (data if isinstance(data, list) else [data]):
            out.append(score(card, a.threshold))
    print(json.dumps(out if len(out) > 1 else out[0], indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
