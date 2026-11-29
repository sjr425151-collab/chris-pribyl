# Spotlight Marketing production engineering extensions

Everything here is Spotlight's own engineering layered on the acquired source methodology
(`methodology-source.md`). It is a proposed internal standard, validated only as far as the
campaign evidence logs show.

## Pipeline
Brief → intelligence → module architecture → compatibility validation → art direction
(3 systems) → **Founder gate** → master references (character sheets, environments) → master
frames per beat → **Founder gate** → short motion segments → assembly → dual QA → delivery
package. Never move a rejected asset downstream.

## Module contract
Every module (hook, meat, CTA) is independently produced with defined **entry and exit states**
(screen composition, character pose, palette, motion vector) so any compatible pair cuts cleanly.
Standard states for an illustrative system:
- `S0_cold`: first frame, no prior context (all hooks start here).
- `H_out_*`: hook exit states, e.g. `H_out_character_center`, `H_out_calendar`, `H_out_phones_field`.
- `M_in_*` / `M_out_*`: meat entry and exit states.
- `CTA_in_*`: CTA entry states, usually `M_out_system_resolved`.
A cut is valid when exit and entry states match, or when a registered transition (TRN-*) bridges them.

## Master-frame-first generation
1. Character sheets (front/¾/side + expressions) per visual system. Benchmark models on the sheet.
2. Scene master frames generated **with the canonical sheet as reference**, never chained from the
   previous generated frame alone (prevents drift).
3. Frames are text-free and logo-free; type, captions, UI labels and brand marks are composited.
4. Keep top ~14% and bottom ~20–35% of 9:16 frames free of key elements (verify current platform
   safe zones in `cap-007-platform.md`).

## Motion
- Generate short segments (one camera move, one dominant action) between approved start/end frames.
- Use **deterministic animation** (SVG/Lottie/After Effects/ffmpeg compositing) when exact geometry,
  counts or timing matter: calendar filling, notification counts, UI cards, typography, logo resolve.
  Generative video is for organic character performance and transformations.
- Escalate to a different model or deterministic compositing after two failed targeted retries.

## Continuity
Compare each take's first/last frames to the canonical sheet and the adjacent module's boundary
frame: silhouette, scale, palette, light direction, motion vector. Prefer an intentional cut to a
morph when a continuous match is not credible.

## Assembly and rendering
Assemble only combinations `compat.py matrix` marks `compatible`. Render per placement
(9:16 master; 4:5 and 1:1 adaptations by re-layout, not blind crop). Constant frame rate per ad.

## Provenance and cost
Ledger every job (`scripts/ledger.py`). Naming: `<CLIENT>_<CAMPAIGN>_<MODULE>_<TAKE>_v###_<MODEL>_<YYYYMMDD>.<ext>`.
Record rights for fonts, music, voices and likenesses before publication.
