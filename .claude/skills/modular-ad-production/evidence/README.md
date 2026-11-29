# Advertising evidence repository

`evidence.json` is the single shared evidence store for all SLM-ACA skills. Each entry:
`id, principle, source_title, source_org_or_authors, url, publication_date, methodology,
sample_size, reported_effect, platform_scope, audience_scope, tier, relevance_to_short_mobile_animated_B2B_ads,
limitations, contradictory_evidence, production_application, validation_requirement, verification_status`.

## Tiers (evidence quality)
- **A** strong controlled experimental or replicated evidence
- **B** credible large-scale observational or well-documented platform research
- **C** credible case studies or limited experiments
- **D** practitioner observations and unvalidated hypotheses
Relevance to our format is rated separately from quality.

## Rules
- Never add an entry without a source you have read (or `verification_status: verified_secondary`
  with the secondary source named). Never fabricate figures; use "not reported".
- Observational findings are correlational; do not phrase them causally in modules.
- Modules cite ids in `evidence`; `mechanism-map.json` maps hook mechanism codes to supporting ids.
- Query: `python3 -c "import json;print([e['id'] for e in json.load(open('evidence.json')) if 'fluency' in e['principle'].lower()])"`

## Known gaps (2026-11-29)
Meta domains were unreachable from the research environment; Meta items are via search summaries
or secondary sources and must be re-verified before publication decisions.
