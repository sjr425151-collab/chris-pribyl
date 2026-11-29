#!/usr/bin/env python3
"""Attach evidence ids to modules from evidence/mechanism-map.json.

Usage: link_evidence.py MODULES_DIR [--dry-run]
Hooks get the general hook ids plus their mechanism's ids; meats and CTAs get their type's ids.
Modules whose mechanism has no mapped evidence keep "hypothesis". Existing explicit ids are kept.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from adlib import SKILL_ROOT, evidence_ids, load_json  # noqa: E402

MAP = SKILL_ROOT / "evidence" / "mechanism-map.json"


def ids_for(mod: dict, mp: dict) -> list[str]:
    section = mp.get(mod["type"], {})
    ids = list(section.get("_all", []))
    if mod["type"] == "hook":
        specific = section.get(mod.get("mechanism"), [])
        if not specific:
            return ["hypothesis"] + ids
        ids += specific
    return ids or ["hypothesis"]


def link(modules_dir: Path, dry: bool = False) -> dict:
    mp, known = load_json(MAP), evidence_ids()
    stats = {"modules": 0, "hypothesis_only_mechanism": 0}
    for name in ("hooks.json", "meats.json", "ctas.json"):
        p = modules_dir / name
        if not p.exists():
            continue
        mods = load_json(p)
        for m in mods:
            new = ids_for(m, mp)
            unknown = [i for i in new if i != "hypothesis" and i not in known]
            if unknown:
                raise ValueError(f"map references unknown evidence ids {unknown}")
            keep = [e for e in m.get("evidence", []) if e != "hypothesis"]
            m["evidence"] = list(dict.fromkeys(keep + new))
            stats["modules"] += 1
            stats["hypothesis_only_mechanism"] += "hypothesis" in m["evidence"]
        if not dry:
            p.write_text(json.dumps(mods, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return stats


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("modules_dir")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    print(json.dumps(link(Path(a.modules_dir), a.dry_run), indent=2))
