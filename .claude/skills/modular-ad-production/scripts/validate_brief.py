#!/usr/bin/env python3
"""Validate a campaign brief: schema + governance logic.

Usage: validate_brief.py BRIEF.json [--json]
Exit 0 = valid (warnings allowed), 1 = invalid.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from adlib import load_json, schema, schema_errors  # noqa: E402


def check(brief: dict) -> tuple[list[str], list[str]]:
    errors = schema_errors(brief, schema("campaign_brief"))
    warnings: list[str] = []
    if errors:
        return errors, warnings
    offer, auth, brand = brief["offer"], brief["authorization"], brief["brand"]
    verified = {c["id"] for c in offer["verified_capabilities"]}
    unverified = {c["id"] for c in offer["unverified_capabilities"]}
    both = verified & unverified
    if both:
        errors.append(f"capabilities listed as both verified and unverified: {sorted(both)}")
    if unverified:
        warnings.append(f"{len(unverified)} unverified capabilities: modules depicting them are concept_only ({sorted(unverified)})")
    if offer["primary_action"]["status"] != "verified":
        warnings.append("primary action unverified: all CTAs are concept_only")
    fup = offer.get("follow_up_process", {})
    if fup.get("status") != "verified":
        warnings.append("follow-up process unverified: CTA 'what happens next' cannot be published")
    if auth["allow_publication"]:
        warnings.append("publication allowed by brief: confirm a separate written Founder authorization exists")
    if brand.get("logo_status", "pending") != "approved" or not any(a["kind"] == "logo" for a in brand["approved_assets"]):
        warnings.append("no approved logo asset: brand resolve must use a placeholder; publication blocked")
    if auth["max_credits"] == 0:
        warnings.append("max_credits is 0: no paid generation authorized")
    return errors, warnings


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("brief")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    errors, warnings = check(load_json(a.brief))
    if a.json:
        print(json.dumps({"valid": not errors, "errors": errors, "warnings": warnings}, indent=2))
    else:
        print("VALID" if not errors else "INVALID")
        for e in errors:
            print("  ERROR  ", e)
        for w in warnings:
            print("  WARN   ", w)
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
