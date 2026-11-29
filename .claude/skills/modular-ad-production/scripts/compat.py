#!/usr/bin/env python3
"""Module validation, compatibility matrix and diversified batch planning.

  compat.py validate MODULES_DIR --brief BRIEF.json
  compat.py matrix   MODULES_DIR --brief BRIEF.json [--out matrix.json]
  compat.py plan     MODULES_DIR --brief BRIEF.json --n 12 [--credits-per-ad 40] [--out plan.json]

Compatibility (hook H, meat M, CTA C) requires:
  awareness   H.awareness within M.awareness_range and C.awareness_range
  routing     M listed in H.compatible_meats
  continuity  H.exit_state in M.entry_states and M.exit_state in C.entry_states
  style       identical style_version
  explicit    no id in another's incompatible_with
  repetition  H.depicts_beat != M.opening_beat   (else 'repetitive')
Publishability additionally requires every capability depicted to be verified in the brief.
"""
from __future__ import annotations

import argparse
import itertools
import json
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from adlib import TARGETS, evidence_ids, load_json, load_modules, schema, schema_errors  # noqa: E402


EXTERNAL_SOURCES = {"own_ads", "own_organic", "competitor_ads", "external_organic", "ad_library"}


def claim_status(mod: dict, verified: set[str], brief: dict | None = None) -> str:
    """'verified' only if every depicted capability is verified, no field holds a
    [PENDING ...] placeholder, and (for CTAs) the brief's action and follow-up are verified."""
    if any(c not in verified for c in mod.get("capabilities_depicted", [])):
        return "concept_only"
    if "[PENDING" in json.dumps(mod):
        return "concept_only"
    if brief is not None and mod.get("type") == "cta":
        offer = brief["offer"]
        if offer["primary_action"].get("status") != "verified" or offer.get("follow_up_process", {}).get("status") != "verified":
            return "concept_only"
    return "verified"


def validate(mods: list[dict], brief: dict) -> dict:
    sch = schema("module")
    errors, warnings = [], []
    ids = Counter(m.get("id") for m in mods)
    for i, n in ids.items():
        if n > 1:
            errors.append(f"duplicate id {i}")
    known_ev = evidence_ids()
    verified = {c["id"] for c in brief["offer"]["verified_capabilities"]}
    known_caps = verified | {c["id"] for c in brief["offer"]["unverified_capabilities"]}
    for m in mods:
        for e in schema_errors(m, sch):
            errors.append(f"{m.get('id', '?')}: {e}")
        for ev in m.get("evidence", []):
            if ev != "hypothesis" and known_ev and ev not in known_ev:
                errors.append(f"{m['id']}: unknown evidence id {ev}")
        for c in m.get("capabilities_depicted", []):
            if c not in known_caps:
                errors.append(f"{m['id']}: capability '{c}' not declared in brief (verified or unverified)")
        if m.get("research_source") in EXTERNAL_SOURCES and not m.get("research_ref"):
            errors.append(f"{m['id']}: research_source '{m['research_source']}' requires research_ref (the actual ad/post studied); use 'first_principles' otherwise")
        if m.get("type") == "hook" and m.get("style_version") != brief["production"]["style_version"]:
            warnings.append(f"{m['id']}: style_version differs from brief")
    by_type = Counter(m.get("type") for m in mods)
    for t, (lo, hi) in TARGETS.items():
        if not lo <= by_type.get(t, 0) <= hi:
            warnings.append(f"{t} count {by_type.get(t, 0)} outside methodology target {lo}-{hi}")
    hooks = [m for m in mods if m.get("type") == "hook"]
    sig = Counter((h.get("mechanism"), h.get("awareness"), h.get("problem")) for h in hooks)
    for k, n in sig.items():
        if n > 1:
            dupes = [h["id"] for h in hooks if (h.get("mechanism"), h.get("awareness"), h.get("problem")) == k]
            errors.append(f"undifferentiated hooks (same mechanism/awareness/problem {k}): {dupes}")
    meat_ids = {m["id"] for m in mods if m.get("type") == "meat"}
    for h in hooks:
        for mid in h.get("compatible_meats", []):
            if mid not in meat_ids:
                errors.append(f"{h['id']}: compatible meat {mid} does not exist")
    coverage = {
        "awareness": dict(sorted(Counter(h.get("awareness") for h in hooks).items())),
        "mechanism": dict(sorted(Counter(h.get("mechanism") for h in hooks).items())),
        "format": dict(sorted(Counter(m.get("format") for m in mods).items())),
    }
    status = Counter(claim_status(m, verified, brief) for m in mods if "capabilities_depicted" in m)
    return {"valid": not errors, "errors": errors, "warnings": warnings, "counts": dict(by_type),
            "coverage": coverage, "claim_status": dict(status)}


def pair_issues(h, m, c) -> list[str]:
    out = []
    lo, hi = m["awareness_range"]
    if not lo <= h["awareness"] <= hi:
        out.append("awareness:hook-meat")
    clo, chi = c["awareness_range"]
    if not clo <= h["awareness"] <= chi:
        out.append("awareness:hook-cta")
    if m["id"] not in h["compatible_meats"]:
        out.append("routing")
    if h["exit_state"] not in m["entry_states"]:
        out.append("continuity:hook-meat")
    if m["exit_state"] not in c["entry_states"]:
        out.append("continuity:meat-cta")
    if len({h["style_version"], m["style_version"], c["style_version"]}) > 1:
        out.append("style")
    ids = {h["id"], m["id"], c["id"]}
    for x in (h, m, c):
        if ids & set(x.get("incompatible_with", [])):
            out.append("explicit")
            break
    if h["depicts_beat"] == m["opening_beat"]:
        out.append("repetitive")
    return out


def matrix(mods: list[dict], brief: dict) -> list[dict]:
    verified = {c["id"] for c in brief["offer"]["verified_capabilities"]}
    hooks = [m for m in mods if m["type"] == "hook"]
    meats = [m for m in mods if m["type"] == "meat"]
    ctas = [m for m in mods if m["type"] == "cta"]
    rows = []
    for h, m, c in itertools.product(hooks, meats, ctas):
        issues = pair_issues(h, m, c)
        compatible = not issues
        claims_ok = all(claim_status(x, verified, brief) == "verified" for x in (h, m, c))
        rows.append({"ad_id": f"AD-{h['id']}-{m['id']}-{c['id']}", "hook": h["id"], "meat": m["id"], "cta": c["id"],
                     "compatible": compatible, "issues": issues,
                     "publishable": compatible and claims_ok,
                     "status": "publishable" if compatible and claims_ok else ("concept_only" if compatible else "blocked")})
    return rows


def plan(mods: list[dict], brief: dict, n: int, credits_per_ad: float | None) -> dict:
    """Greedy diversified selection: each pick maximizes new coverage of
    (awareness, mechanism, meat, cta, format, problem) plus hook priority."""
    by_id = {m["id"]: m for m in mods}
    cands = [r for r in matrix(mods, brief) if r["compatible"]]
    seen: dict[str, set] = {k: set() for k in ("awareness", "mechanism", "meat", "cta", "format", "problem")}
    used_hooks: set[str] = set()
    picks = []
    budget = brief["authorization"]["max_credits"]
    while cands and len(picks) < n:
        def gain(r):
            h = by_id[r["hook"]]
            feats = {"awareness": h["awareness"], "mechanism": h["mechanism"], "meat": r["meat"],
                     "cta": r["cta"], "format": h["format"], "problem": h.get("problem")}
            g = sum(1 for k, v in feats.items() if v not in seen[k])
            g += 0.25 * h.get("priority", 0)
            if r["hook"] in used_hooks:
                g -= 3
            return g, feats
        best = max(cands, key=lambda r: gain(r)[0])
        g, feats = gain(best)
        for k, v in feats.items():
            seen[k].add(v)
        used_hooks.add(best["hook"])
        picks.append({**best, "diversity_gain": round(g, 2)})
        cands.remove(best)
    est = None if credits_per_ad is None else round(credits_per_ad * len(picks), 2)
    return {"n_requested": n, "n_selected": len(picks), "estimated_credits": est,
            "within_budget": None if est is None else est <= budget,
            "coverage": {k: sorted(map(str, v)) for k, v in seen.items()}, "selection": picks}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["validate", "matrix", "plan"])
    ap.add_argument("modules_dir")
    ap.add_argument("--brief", required=True)
    ap.add_argument("--n", type=int, default=12)
    ap.add_argument("--credits-per-ad", type=float)
    ap.add_argument("--out")
    a = ap.parse_args(argv)
    mods, brief = load_modules(a.modules_dir), load_json(a.brief)
    if a.cmd == "validate":
        res = validate(mods, brief)
    else:
        v = validate(mods, brief)
        if not v["valid"]:
            print(json.dumps(v, indent=2))
            return 1
        if a.cmd == "matrix":
            rows = matrix(mods, brief)
            res = {"total": len(rows), "compatible": sum(r["compatible"] for r in rows),
                   "publishable": sum(r["publishable"] for r in rows),
                   "issue_counts": dict(Counter(i for r in rows for i in r["issues"])), "rows": rows}
        else:
            res = plan(mods, brief, a.n, a.credits_per_ad)
    text = json.dumps(res, indent=2)
    if a.out:
        Path(a.out).write_text(text + "\n", encoding="utf-8")
        summary = {k: v for k, v in res.items() if k not in ("rows", "selection")}
        print(json.dumps(summary, indent=2))
    else:
        print(text)
    return 0 if res.get("valid", True) else 1


if __name__ == "__main__":
    sys.exit(main())
