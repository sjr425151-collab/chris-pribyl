#!/usr/bin/env python3
"""Generation provenance and cost ledger (JSON Lines).

  ledger.py add LEDGER.jsonl --job JOB --model M --asset ASSET --credits 2 --path renders/x.png \
      --prompt-version P1 [--refs JOB,JOB] [--params '{"quality":"high"}'] [--decision approved|rejected|review] [--note TEXT]
  ledger.py decide LEDGER.jsonl --job JOB --decision approved|rejected|superseded [--note TEXT]
  ledger.py summary LEDGER.jsonl --cap 1000
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from collections import Counter
from pathlib import Path

REQUIRED = ("job_id", "model", "asset_id", "credits", "output_path", "prompt_version")


def add(path: Path, entry: dict) -> dict:
    missing = [k for k in REQUIRED if entry.get(k) in (None, "")]
    if missing:
        raise ValueError(f"missing fields: {missing}")
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip() and json.loads(line)["job_id"] == entry["job_id"]:
                raise ValueError(f"job {entry['job_id']} already logged")
    entry.setdefault("timestamp", dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
    entry.setdefault("decision", "review")
    with path.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry, sort_keys=True) + "\n")
    return entry


def decide(path: Path, job_id: str, decision: str, note: str = "") -> dict:
    """Record a review decision on a logged job, keeping prior decisions in `decision_history`."""
    rows = [json.loads(l) for l in path.read_text(encoding="utf-8").splitlines() if l.strip()]
    hit = next((r for r in rows if r["job_id"] == job_id), None)
    if hit is None:
        raise ValueError(f"job {job_id} not in ledger")
    hit.setdefault("decision_history", []).append({"decision": hit.get("decision"), "note": hit.get("note", "")})
    hit["decision"], hit["note"] = decision, note
    hit["decided_at"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    path.write_text("".join(json.dumps(r, sort_keys=True) + "\n" for r in rows), encoding="utf-8")
    return hit


def summary(path: Path, cap: float) -> dict:
    rows = [json.loads(l) for l in path.read_text(encoding="utf-8").splitlines() if l.strip()]
    spent = round(sum(float(r["credits"]) for r in rows), 2)
    pct = round(100 * spent / cap, 1) if cap else None
    state = "ok"
    if cap and spent >= cap:
        state = "STOP: budget exhausted"
    elif cap and spent >= 0.8 * cap:
        state = "REVIEW: 80% of budget reached"
    return {"jobs": len(rows), "credits_spent": spent, "cap": cap, "pct_of_cap": pct, "state": state,
            "by_model": dict(Counter(r["model"] for r in rows)),
            "by_decision": dict(Counter(r.get("decision", "review") for r in rows))}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    a_add = sub.add_parser("add")
    a_add.add_argument("ledger")
    for f in ("job", "model", "asset", "path", "prompt-version"):
        a_add.add_argument(f"--{f}", required=True)
    a_add.add_argument("--credits", type=float, required=True)
    a_add.add_argument("--refs", default="")
    a_add.add_argument("--params", default="{}")
    a_add.add_argument("--decision", default="review", choices=["review", "approved", "rejected", "superseded"])
    a_add.add_argument("--note", default="")
    a_dec = sub.add_parser("decide")
    a_dec.add_argument("ledger")
    a_dec.add_argument("--job", required=True)
    a_dec.add_argument("--decision", required=True, choices=["review", "approved", "rejected", "superseded"])
    a_dec.add_argument("--note", default="")
    a_sum = sub.add_parser("summary")
    a_sum.add_argument("ledger")
    a_sum.add_argument("--cap", type=float, required=True)
    a = ap.parse_args(argv)
    if a.cmd == "add":
        e = add(Path(a.ledger), {"job_id": a.job, "model": a.model, "asset_id": a.asset, "credits": a.credits,
                                 "output_path": a.path, "prompt_version": a.prompt_version,
                                 "references": [r for r in a.refs.split(",") if r], "params": json.loads(a.params),
                                 "decision": a.decision, "note": a.note})
        print(json.dumps(e))
    elif a.cmd == "decide":
        print(json.dumps(decide(Path(a.ledger), a.job, a.decision, a.note)))
    else:
        print(json.dumps(summary(Path(a.ledger), a.cap), indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
