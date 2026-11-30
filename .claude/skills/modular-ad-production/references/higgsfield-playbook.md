# Higgsfield production playbook

Verified in this account via MCP on 2026-11-29 (plan: ultra). Re-verify with
`models_explore` before each campaign; catalogs and prices change.

## Verified capabilities used
| Need | Tool / model | Notes |
|---|---|---|
| Character sheets, master frames | `generate_image(_batch)` · `gpt_image_2_6` quality `high`, `2k` | ≈2 credits/image (quoted). Up to 16 `image_references`. Aspect ratios incl. 9:16, 4:5, 1:1, 3:2. |
| Alternate illustrator | `nano_banana_2` `2k` | ≈2 credits. Catalog purpose: new illustrated characters. |
| Vector/brand elements | `recraft_v4_1` `vector` | Not used for logos without an approved source mark. |
| Motion from frames | `seedance_2_5` (default), `minimax_h3`, `flux_3_video`, `magi_2` | Start/end-frame control (`start_image`/`end_image`); durations 4–30 s depending on model. Not yet benchmarked here. |
| Audio | `generate_audio` (`mirelo_text_to_audio` SFX, music models) | Check commercial terms before publication. |
| Costing | `estimate_image_cost`, `estimate_video_cost` | Quote before every new model/setting. |
| Provenance | `create_project` + `folder_id` on every job | Project: SLM AUTH-001 AI Ad Creative Pilot. |

## Production findings (campaign evidence, not general rules)
- F-001 (2026-11-29, AUTH-001): on 3 character-sheet prompts, `gpt_image_2_6` followed the sheet
  spec (3 views + 3 expressions per character, proportions, accessories) in 3/3; `nano_banana_2`
  dropped views, added unrequested legs and lost accessories in 3/3. Hypothesis: prefer
  `gpt_image_2_6` for sheets and reference-driven frames. Sample n=3 per model; re-test per style.
- F-002: monoline-on-dark prompts drift toward stick figures/emoji; specify geometric primitives,
  "no legs", and a product-like silhouette.
- F-003: prompts must say "no text, letters, numbers, logos"; composite all type in post.

- F-004 (2026-11-30): light/lamp wording ("casts a light cone") can flip a flat light-paper style
  to a dark glowing scene; add "no dark background, no glow, no light rays" whenever light is mentioned.
- F-005: quoted 5 s 9:16 video costs on this account: MiniMax H3 2K = 10, Seedance 2.5 480p draft = 15,
  720p = 35, 1080p = 80 credits.
- F-006 (2026-11-30): MiniMax H3 quoted duration=4 (8 credits) but all 8 jobs failed at that
  duration, uncharged; duration=5 works. A quote does not prove a setting runs: test one job before a batch.

## Rules
- Estimate, then batch independent frames (≤12 per batch); wait with `jobs_wait`.
- Pass the canonical sheet job id as `image_references` for every scene frame.
- Never retry a submission with an unknown outcome; check the job first.
