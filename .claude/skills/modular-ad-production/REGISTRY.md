# Capability registry — Spotlight Marketing AI Ad Content Creation

Nine logical capabilities, implemented as three native skills so each has one clear trigger and the
orchestrator loads specialist guidance only when a production step needs it (progressive disclosure).

| ID | Capability | Native implementation | Invocation |
|---|---|---|---|
| SLM-ACA-SKILL-001 | Modular Advertising Content Production | `modular-ad-production/SKILL.md` | Skill `modular-ad-production` |
| SLM-ACA-SKILL-002 | Advertising Psychology & Persuasion | `modular-ad-production/references/cap-002-psychology.md` | Loaded by 001 at step 2 |
| SLM-ACA-SKILL-003 | Hook Engineering & Attention Capture | `modular-ad-production/references/cap-003-hooks.md` | Loaded by 001 at step 2 |
| SLM-ACA-SKILL-004 | Viewer Retention & Narrative Engineering | `modular-ad-production/references/cap-004-retention.md` | Loaded by 001 at step 2 |
| SLM-ACA-SKILL-005 | Visual Communication & Motion Psychology | `modular-ad-production/references/cap-005-visual-motion.md` | Loaded by 001 at step 4 |
| SLM-ACA-SKILL-006 | Conversion Messaging & CTA Engineering | `modular-ad-production/references/cap-006-cta.md` | Loaded by 001 at step 2 |
| SLM-ACA-SKILL-007 | Platform-Specific Creative Optimization | `modular-ad-production/references/cap-007-platform.md` | Loaded by 001 at step 7 |
| SLM-ACA-SKILL-008 | Statistical Creative Testing & Performance Intelligence | `ad-performance-intelligence/SKILL.md` | Skill `ad-performance-intelligence` |
| SLM-ACA-SKILL-009 | Advertising Creative Quality Assurance | `ad-creative-qa/SKILL.md` | Skill `ad-creative-qa` |

Shared resources (single source of truth, referenced by all three skills):
- `modular-ad-production/evidence/evidence.json` — evidence repository (Tier A–D).
- `modular-ad-production/scripts/adlib.py` — shared loaders and constants (awareness levels, formats).

## File map (001)
- `references/methodology-source.md` — the acquired 50-5-3 methodology (source material, with its verification limits).
- `references/production-extensions.md` — Spotlight's engineering extensions (clearly separated from the source).
- `references/higgsfield-playbook.md` — verified model capabilities and production findings.
- `schemas/` — campaign brief, module (hook/meat/CTA), ledger entry.
- `templates/` — campaign brief, shot record.
- `scripts/` — `validate_brief.py`, `compat.py` (validate / matrix / plan), `link_evidence.py`, `ledger.py`.
- `tests/` — `python3 -m unittest discover -s .claude/skills -p 'test_*.py'`.
