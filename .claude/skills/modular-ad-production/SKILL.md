---
name: modular-ad-production
description: SLM-ACA-SKILL-001 Modular Advertising Content Production (v0.1.0). Use when planning or producing a paid-social advertising campaign with the 50-5-3 method (50 hooks, 3-5 core narratives "meats", 1-3 CTAs) - validating a campaign brief, writing hook/meat/CTA modules, checking module compatibility, prioritizing combinations, art direction, character sheets, master frames, Higgsfield image/video generation, assembly, or provenance/cost tracking. Campaign-independent; also hosts capability modules 002-007 (psychology, hooks, retention, visual/motion, CTA, platform).
---

# Modular Advertising Content Production (SLM-ACA-SKILL-001 v0.1.0)

Produces **actual ad assets** (renders, animated modules, assembled ads) from a structured brief.
Scripts, prompts and storyboards are intermediate deliverables. Never report an asset as produced
unless a generation job or render file exists and is logged in the ledger.

## Non-negotiable gates
1. **Authorization**: read `brief.authorization` before spending. Never exceed `budget.max_credits`,
   never deploy, publish, bid or purchase. Stop at 80% of budget and report; stop at 100%.
2. **Claims**: every module lists `capabilities_depicted` and `claims`. Anything not in
   `brief.offer.verified_capabilities` makes the module `concept_only` (internal review allowed,
   publication blocked). `[PENDING ...]` placeholders and unverified CTA actions/follow-ups are also
   concept_only. Tag hook `research_source` as external only with a `research_ref` to the actual ad
   or post studied. Never invent statistics, testimonials, guarantees, urgency or scarcity.
3. **Brand**: use only `brief.brand.approved_assets`. Do not generate logos or typography in models;
   composite approved vectors deterministically. If no approved mark exists, use a placeholder and say so.
4. **Founder gates**: visual direction approval before motion; batch authorization before batches.

## Workflow (load references only at the step that needs them)
| Step | Action | Load |
|---|---|---|
| 0 Intake | Fill `templates/campaign_brief.template.json`; run `scripts/validate_brief.py brief.json` | `schemas/campaign_brief.schema.json` |
| 1 Intelligence | Pull relevant entries from `evidence/evidence.json` (filter by principle); research gaps | `evidence/README.md` |
| 2 Architecture | Write 50 hooks / 3-5 meats / 1-3 CTAs as modules (`schemas/module.schema.json`) | `references/methodology-source.md`, `cap-003-hooks.md`, `cap-004-retention.md`, `cap-006-cta.md`, `cap-002-psychology.md` |
| 3 Validate | `scripts/link_evidence.py <modules_dir>`, then `scripts/compat.py validate <modules_dir> --brief brief.json`, then `matrix` and `plan` | `evidence/mechanism-map.json` |
| 4 Art direction | 3 differentiated visual systems; character sheets first; text-free frames | `cap-005-visual-motion.md`, `references/production-extensions.md` |
| 5 Generate | Master-frame-first on Higgsfield; estimate cost, batch, log every job | `references/higgsfield-playbook.md` |
| 6 Motion | Short controlled segments from approved start/end frames; deterministic motion for UI, text, calendars | `references/production-extensions.md` |
| 7 Assemble | Only combinations marked `compatible` by `compat.py`; per-platform renders | `cap-007-platform.md` |
| 8 QA | Invoke the `ad-creative-qa` skill on rendered output (not prompts) | — |
| 9 Learn | Feed authorized performance data to `ad-performance-intelligence`; update `CHANGELOG.md` only via the change rule below | — |

## Provenance and cost
Log every generation with `scripts/ledger.py add` (job id, model, params, prompt version, references,
credits, output path, decision). `scripts/ledger.py summary` reports spend vs cap.

## Change rule
Isolated observations go to the campaign's `learnings.md` as hypotheses. Promote to a skill rule only
with Tier A/B evidence or repeated, documented production results plus Founder review; record in
`CHANGELOG.md` with the reason and a revert path.

Capability registry and file map: `REGISTRY.md`.
