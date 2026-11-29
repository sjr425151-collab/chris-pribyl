# Experimentation methodology (v0.1.0)

## Metric definitions (fixed denominators)
| Metric | Numerator | Denominator |
|---|---|---|
| Hook rate (3-s view rate) | 3-second video plays | impressions |
| Hold / avg watch | total watch time | video plays |
| Completion rate | plays to 100% (or ThruPlay, state which) | impressions |
| Outbound CTR | outbound clicks | impressions |
| Landing-page CVR | qualified form submits + qualified calls | landing-page views |
| Cost per qualified lead | spend | leads meeting the written qualification definition |
| Cost per qualified appointment | spend | appointments booked from qualified leads |
| Attendance rate | appointments attended | appointments booked |
| CAC | attributable spend | new customers |
Qualification definitions must be written before the test starts.

## Hypothesis template
`TEST-###` · variable · control · treatment · primary metric · secondary/guardrail metrics ·
expected direction · MDE · required n per arm · max duration · decision rule · randomized? (y/n)

## Safeguards
- **Power**: compute n before launch; if the budget cannot reach n, test a bigger difference
  (concept-level, not wording) or use an upstream metric as a screen, labelled as such.
- **Confidence intervals** reported for every rate (Wilson).
- **Multiple comparisons**: Holm-Bonferroni across all arms/metrics in a test family.
- **No peeking**: decide at planned n or use a pre-specified sequential rule.
- **Unequal delivery**: platform optimization skews delivery; compare only within randomized splits,
  or label observational. Check audience/placement mix per arm.
- **Selection & survivorship bias**: report all tested creatives, not just winners.
- **Attribution limits**: platform-reported conversions are modelled; reconcile with CRM.
- **Interactions**: hook × meat effects are not additive by default; test combinations, not parts,
  for final decisions.
- **Fatigue**: track metric vs cumulative frequency; flag when cost per result rises materially
  versus the ad's own earlier window (platform "creative fatigue" labels as a secondary signal).
- Advertising effects are often small relative to noise; very large samples may be required
  (see evidence repository, principle "measurement power").

## Staged production linkage
Stage 1 concept screen (few, very different concepts) → Stage 2 hook exploration on the winning
concept → Stage 3 meat/CTA optimization → expansion. Spend production effort where the expected
information value per credit is highest.
