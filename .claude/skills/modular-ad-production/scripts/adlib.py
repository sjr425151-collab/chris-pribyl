"""Shared helpers for the SLM-ACA skills (stdlib + optional jsonschema)."""
from __future__ import annotations

import json
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]
SCHEMAS = SKILL_ROOT / "schemas"
EVIDENCE = SKILL_ROOT / "evidence" / "evidence.json"

AWARENESS = {1: "unaware", 2: "problem_aware", 3: "solution_aware", 4: "product_aware", 5: "most_aware"}
FORMATS = ("demonstration", "testimonial", "educational", "story", "faceless")
TARGETS = {"hook": (50, 50), "meat": (3, 5), "cta": (1, 3)}


def load_json(path):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def schema(name: str) -> dict:
    return load_json(SCHEMAS / f"{name}.schema.json")


def schema_errors(instance, schema_doc) -> list[str]:
    """Return human-readable schema errors. Uses jsonschema when installed; otherwise
    falls back to checking top-level required keys only (reported as a limitation)."""
    try:
        import jsonschema  # type: ignore
    except ImportError:  # pragma: no cover - environment dependent
        missing = [k for k in schema_doc.get("required", []) if k not in instance]
        errs = [f"missing required field: {k}" for k in missing]
        return errs + ["NOTE: jsonschema not installed; only top-level required fields were checked"]
    validator = jsonschema.Draft202012Validator(schema_doc)
    out = []
    for err in sorted(validator.iter_errors(instance), key=lambda e: list(e.absolute_path)):
        loc = "/".join(str(p) for p in err.absolute_path) or "<root>"
        out.append(f"{loc}: {err.message}")
    return out


def load_modules(modules_dir) -> list[dict]:
    """Load hooks.json, meats.json, ctas.json (each a JSON array) from a directory."""
    d = Path(modules_dir)
    mods: list[dict] = []
    for name in ("hooks.json", "meats.json", "ctas.json"):
        p = d / name
        if p.exists():
            mods.extend(load_json(p))
    return mods


def evidence_ids() -> set[str]:
    if not EVIDENCE.exists():
        return set()
    return {e["id"] for e in load_json(EVIDENCE)}
