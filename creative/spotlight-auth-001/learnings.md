# AUTH-001 learnings (hypotheses until promoted via the skill change rule)

| ID | Date | Observation | Evidence | Status |
|---|---|---|---|---|
| L-001 | 2026-11-29 | GPT Image 2.6 followed character-sheet specs better than Nano Banana 2 (3/3 vs 0/3) | ledger jobs e64c…, 505d…, 84c8…, 0f86…, 1839…, 2567… | campaign finding (n=3) |
| L-002 | 2026-11-29 | Monoline-on-dark prompts drift to stick figures unless geometric primitives and "no legs" are specified | C v1 vs C v2 | campaign finding |
| L-003 | 2026-11-29 | Thin linework (Direction C) loses icons at 270×480 | `qa/scores_phase02.json` | campaign finding |
| L-004 | 2026-11-29 | Scene prompts with an 18–20% bottom margin still placed key elements in the Reels UI zone | QA defects F10 | proposed skill change P-001 |
| L-005 | 2026-11-29 | Reference-sheet conditioning held character identity across all 12 scene frames in A/B/C | visual review | campaign finding |
| L-006 | 2026-11-29 | Generated frames are 1520×2688 (≈0.5% wider than 9:16): crop in finishing | file probe | process note |
| L-007 | 2026-11-29 | New project skills are not discoverable until a new session starts | `evidence-of-skill/discovery-2026-11-29.md` | process note |
| L-008 | 2026-11-30 | Explicit "all elements between 14% and 62% of height; bottom 38% plain" kept 10/11 frames Reels-safe (Phase 02: 8/12 with an 18-20% margin) | `qa/scores_phase03.json` | supports proposed P-001 |
| L-009 | 2026-11-30 | Multi-reference conditioning (turnaround + cast + prop kit) held 8 recurring identities across 11 frames | visual review | campaign finding |
| L-010 | 2026-11-30 | A prompt with "lamp casts a light cone" drifted to a black background with glow (F02); naming "no dark background, no glow" fixed it on retry 1 | ledger F02 | prompt-weakness finding |
| L-011 | 2026-11-30 | Deterministic calendar module: exact counts/timing, 0 credits, ~20 s render | `motion/calendar_fill.py` | supports hybrid motion plan |
| L-012 | 2026-11-30 | MiniMax H3 at duration=4: 8/8 jobs failed (uncharged); duration=5 succeeds. Test one job before batching a new setting | ledger SHOT-* | playbook F-006 |
| L-013 | 2026-11-30 | MiniMax H3 same-start/end shots: 7/7 temporally stable, but 3/7 had mid-clip flaws (glow, fading UI); trimming to clean ranges salvaged all | ledger SHOT-*-r1 | generate 5 s, plan to use ~2 s |
| L-014 | 2026-11-30 | Founder rejected v002 story: separate idling tableaux showed no cause and effect. v003 fixes it with one continuous world, a followed object and a camera that travels with it; built deterministically from sprites cut out of approved sheets (0 credits) | Founder feedback; motion/story/ | candidate skill rule: storyboard the hand-offs before generating shots |
| L-015 | 2026-11-30 | Founder on v003: story works, but small single-line captions do not suit Meta and animation felt thin. v004: 84px two-line captions with an amber key phrase inside the 15-27% band, action in 28-65%, CTA button; blinks, squash/stretch, animated form, ringing handsets, live voice bubbles | Founder feedback; build_story_v4.py | candidate type rule for cap-007 |
| L-016 | 2026-11-30 | Founder corrected the service story: the agency runs the ads (not an AI); AI agents take calls or screen leads through quiz forms; qualified leads are booked. Brief updated; v005 rebuilt around it | Founder message; brief.json | modules M-001..M-005 and hooks need a rewrite pass against this before any batch |
| L-017 | 2026-11-30 | "Top 0.1% Meta ad text" cannot be sourced: search found only vendor blogs with conflicting, unsourced numbers (hook-rate benchmarks 25-45%, a '63%' figure attributed to two different claims). Copy follows documented practice only | WebSearch 2026-11-30 | do not cite top-percentile copy claims |
| L-018 | 2026-11-30 | Shot-per-clip build (13 clips, each replaceable) with close-ups improved detail; 4/4 MiniMax hero clips usable after choosing clean 2.3 s ranges | motion/v5/shotlist.json | candidate default structure |
