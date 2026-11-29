---
name: ad-performance-intelligence
description: SLM-ACA-SKILL-008 Statistical Creative Testing & Performance Intelligence (v0.1.0). Use to design creative tests (hypotheses, sample size, minimum detectable effect), and to analyze AUTHORIZED campaign performance data for ad creatives - confidence intervals, multiple-comparison correction, fatigue, and whether a "winner" can be declared. Never deploys ads, sets bids or authorizes spend.
---

# Statistical Creative Testing & Performance Intelligence (SLM-ACA-SKILL-008 v0.1.0)

Boundaries: produces hypotheses, test designs and analyses. It does not launch, pause, bid or spend.
It only ingests performance data the Founder has authorized.

## Workflow
1. **Hypothesis** per test: one creative variable (e.g. hook mechanism PR vs OF), the metric, the
   expected direction, the decision it will drive. Template in `references/experimentation.md`.
2. **Design**: prefer randomized split tests (platform A/B tools) over observational comparisons.
   Compute required sample: `scripts/ab_stats.py size --p0 0.02 --mde-rel 0.25`.
3. **Metrics**: use the definitions table in `references/experimentation.md`; never change a
   denominator mid-test. Prioritize commercial outcomes (cost per qualified lead/appointment) over
   vanity metrics.
4. **Analyze**: `scripts/ab_stats.py compare data.csv --metric ...` → Wilson CIs, two-proportion
   tests, Holm correction, and a `decision` that refuses a winner when samples are underpowered.
5. **Label**: randomized → causal language allowed within scope; otherwise "observational".
6. **Learn**: write results to the campaign `learnings.md`; promote to skill rules only per the
   change rule in `../modular-ad-production/SKILL.md`.
