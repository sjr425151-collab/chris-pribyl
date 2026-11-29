# AUTH-001 creative test plan (draft, SLM-ACA-SKILL-008)

No campaign data exists yet. Baselines below are **planning assumptions**, not measurements or
benchmarks; replace them with the first week's observed rates. Sample sizes come from
`ab_stats.py size` (two-sided α=0.05, power 0.8, per arm). Nothing here authorizes spend or launch.

| Test | Variable (concept-level contrast) | Primary metric | Assumed baseline | MDE (rel.) | n per arm |
|---|---|---|---|---|---|
| TEST-001 | Hook mechanism: problem-recognition (H-011) vs curiosity-gap (H-027), same meat + CTA | 3-s view rate (3-s plays / impressions) | 25% | 15% | 2,193 impressions |
| TEST-002 | Meat: M-001 full ecosystem vs M-004 owner-at-work | Outbound CTR | 1% | 50% | 7,750 impressions |
| TEST-003 | Same as TEST-002 with smaller effect | Outbound CTR | 1% | 25% | 27,937 impressions |
| TEST-004 | CTA framing CTA-001 vs CTA-002 | Landing-page CVR (qualified submits+calls / LP views) | 5% | 30% | 3,780 LP views |

Reading: at a 1% CTR, 20,000 impressions per arm can only detect a ~30% relative difference. Small
budgets should therefore test **large, concept-level contrasts** and use upstream metrics as screens,
labelled as such; commercial metrics (cost per qualified appointment) need far more volume
(see EV-047 on ad-measurement power).

Rules: randomized split tests only for causal claims; Holm correction across arms; no peeking before
planned n; report every tested creative; qualification definitions written before launch.
