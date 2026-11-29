---
name: ad-creative-qa
description: SLM-ACA-SKILL-009 Advertising Creative Quality Assurance (v0.1.0). Use to review RENDERED ad assets (frames, animatics, finished ads) with the dual 100-point production and strategic rubrics, critical-failure gates, defect taxonomy and independent review roles. Not for scoring prompts or scripts alone.
---

# Advertising Creative QA (SLM-ACA-SKILL-009 v0.1.0)

1. Inspect the actual render (image/video frames) at full size and at phone scale (270×480).
   Never score from a prompt. If only a prompt exists, the verdict is `NOT_REVIEWABLE`.
2. Score both rubrics in `references/rubrics.md` (0–5 per criterion, with an observation for each).
   Mark criteria that the asset's stage cannot show (e.g. audio on a still) as `null`; the script
   rescales and labels the result `partial`.
3. Record critical failures (list in rubrics). Any critical failure = `FAIL` regardless of score.
4. Run `python3 scripts/qa_score.py SCORECARD.json` → verdict, totals, gaps.
5. Pass threshold: ≥95 on **both** rubrics, zero critical failures, and not `partial` for release.
6. Assign independent reviewers per role (strategy, persuasion, art direction, animation/technical,
   compliance, statistics). An AI review is one reviewer; compliance and final release always need
   a human reviewer.

Scores are internal production acceptance, never predictions of ad performance. Recalibrate weights
only through `ad-performance-intelligence` evidence and the change rule in
`../modular-ad-production/SKILL.md`.
