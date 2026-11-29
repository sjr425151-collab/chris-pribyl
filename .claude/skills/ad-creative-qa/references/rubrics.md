# Dual QA rubrics (v0.1.0)

Each criterion is scored 0–5 against observable evidence; weighted points = weight × score / 5.

## Production quality (100)
| Key | Criterion | Weight | 5 = |
|---|---|---|---|
| animation | Animation execution | 15 | Smooth, intentional easing; no jitter, morph artifacts or flicker |
| clarity | Visual clarity | 15 | One focal point per beat; readable at 270×480 |
| consistency | Character & visual consistency | 10 | Matches canonical sheet: silhouette, palette, accessories, proportions |
| brand | Brand alignment | 10 | Approved assets only; palette and voice per brief |
| technical | Technical delivery | 10 | Correct resolution, fps, codec, safe zones, no compression artifacts |
| audio | Audio quality | 5 | Licensed, balanced, supports visuals, works muted |
| editing | Editing | 10 | Cuts on action, pacing serves comprehension |
| continuity | Modular continuity | 10 | Entry/exit states match across hook→meat→CTA |
| accessibility | Accessibility | 5 | Captions, contrast, no flashing hazards |
| compliance | Compliance | 10 | Only verified claims; policy-safe |

## Strategic creative quality (100)
| Key | Criterion | Weight | 5 = |
|---|---|---|---|
| relevance | Audience relevance | 10 | Target sees their own situation |
| hook | Hook strength | 15 | First frame has a single engineered focal point with a named mechanism |
| awareness | Awareness alignment | 10 | Message depth matches awareness level |
| value | Value proposition clarity | 15 | Benefit understandable without sound or text |
| retention | Retention architecture | 10 | Each beat changes state; open loop resolved |
| persuasion | Persuasive effectiveness | 10 | Problem, outcome, objection addressed honestly |
| narrative | Narrative coherence | 10 | Cause→effect chain unbroken |
| offer | Offer comprehension | 5 | Viewer can say what they get |
| cta | CTA effectiveness | 10 | Five CTA principles satisfied with verified content |
| evidence | Evidence alignment | 5 | Techniques trace to evidence ids or flagged hypotheses |

## Critical failures (automatic FAIL)
CF01 unsupported claim · CF02 inconsistent character · CF03 confusing story · CF04 visible generation
artifact · CF05 broken transition · CF06 unreadable at mobile scale · CF07 misleading capability ·
CF08 unlicensed asset · CF09 incorrect/unapproved branding · CF10 incompatible modules ·
CF11 fabricated social proof/urgency.

## Defect taxonomy
F01 composition · F02 geometry · F03 texture · F04 temporal flicker · F05 camera · F06 continuity ·
F07 color · F08 branding · F09 encoding · F10 accessibility/performance · F11 rights · F12 claims.

## Scorecard format (input to `scripts/qa_score.py`)
```json
{"asset_id": "A3", "stage": "master_frame", "reviewer": "claude-ai", "reviewer_role": "art_direction",
 "production": {"animation": null, "clarity": {"score": 5, "note": "..."}},
 "strategic": {"hook": {"score": 4, "note": "..."}},
 "critical_failures": [], "defects": [{"code": "F01", "severity": "minor", "note": "..."}]}
```
