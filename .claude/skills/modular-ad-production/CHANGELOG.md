# Changelog — SLM-ACA skills

## 0.1.0 — 2026-11-29 (AUTH-001, Supplemental Directives 01–02)
- Initial native implementation: `modular-ad-production` (001, hosting 002–007),
  `ad-creative-qa` (009), `ad-performance-intelligence` (008).
- Schemas (brief, module), templates, utilities (`validate_brief`, `compat`, `ledger`, `qa_score`,
  `ab_stats`), 25 unit tests.
- Higgsfield playbook findings F-001..F-003 recorded as campaign evidence (not general rules).

## 0.1.0-r1 — 2026-11-29 (defects found by the first native invocation)
- compat: CTAs with an unverified primary action/follow-up, and any module containing a
  `[PENDING ...]` placeholder, are now `concept_only` (previously counted as verified).
- compat + schema: an external `research_source` requires `research_ref`; prevents implying
  research that did not happen (18 AUTH-001 hooks re-tagged `first_principles`).
- cap-002: loss-framing guidance corrected to match evidence EV-042/EV-043.
- Added `link_evidence.py` and `evidence/mechanism-map.json`; 3 regression tests.

## 0.1.0-r2 — 2026-11-30 (AUTH-001 Phase 03)
- ledger: `decide` command records review decisions with history (motion benchmark needed it).
- ad-creative-qa: `temporal_check.py` objective flicker/pop and loop-seam check for single shots;
  caught a real artifact (phones popping with motion-blur smear) that frame sampling alone missed.
- higgsfield-playbook: F-004 (light wording flips style to dark/glow), F-005 (video cost quotes).

## Proposed 0.1.1 — pending Founder review
- P-001 Default 9:16 master-frame prompts to the stricter Reels safe zone (keep key elements
  between ~14% from top and ~35% from bottom). Reason: AUTH-001 QA found key elements inside the
  Reels bottom UI zone in 4 of 12 scene frames composed to an 18–20% bottom margin. Evidence:
  platform guidance is secondary-source (see cap-007). Revert: restore the 20–35% range text in
  `production-extensions.md`.
- P-003 Motion routing rule: character performance → MiniMax H3 (benchmark: 1440p, seamless loop,
  10 credits/5 s); prop multiplication/UI/calendar → deterministic vector; Seedance 2.5 as fallback
  for complex generated transformations. Evidence: AUTH-001 benchmark (n=2 shots × 2 models).
- P-002 Require ≥3 views on character sheets and auto-reject sheets with fewer (C v2 rendered 2/3).
