# SLM-ACA-SKILL-003 — Hook Engineering & Attention Capture

A hook is the first 1–3 s of an ad. The first frame is an engineered asset, not a byproduct.

## Required fields per hook (enforced by `schemas/module.schema.json`)
`mechanism` · `awareness` (1–5) · `first_frame` (composition, single focal point, what is legible at
thumbnail scale) · `intended_response` (what the viewer should think/feel in ≤2 s) · `evidence`
(evidence ids, or `"hypothesis"`) · `compatible_meats` · `exit_state` · `format`.

## Mechanism catalog (choose one primary per hook)
| Code | Mechanism | Typical awareness | First-frame rule |
|---|---|---|---|
| PI | Pattern interrupt (unexpected object/motion) | 1–2 | One incongruent element, high contrast |
| OF | Outcome first (show the end state, then rewind) | 2–4 | Result visible in frame 1 |
| BD | Immediate benefit demonstration | 3–4 | Mechanism mid-action |
| VT | Unexpected visual transformation | 1–3 | Object that is clearly about to change |
| CG | Curiosity gap / open loop | 1–3 | Incomplete state that begs completion |
| PR | Problem recognition | 2 | The pain made visible (pile, empty, missed) |
| VC | Visual contrast / before-after | 2–3 | Split frame, same items, two states |
| AI | Specific audience identification | 2–5 | Role-specific setting or tool, no personal-attribute claims |
| VM | Visual metaphor | 1–3 | One metaphor object, nothing else |
| OR | Objection recognition | 4–5 | The objection embodied ("too complicated" tangle) |
| ET | Relevant emotional trigger (relief, pride, calm) | 2–4 | Character emotion legible at small size |
| SQ | Specific question/number (only verified numbers) | 3–5 | Composited type, never generated |

## Rules
- No logo-first openings, slow establishing shots or decorative intros unless justified in the module.
- One focal point; readable at ~25% scale (test by downscaling the frame to 270×480).
- Diversify by mechanism × awareness × problem, not by wording. Two hooks with the same mechanism,
  awareness and problem are a duplicate even if visuals differ (`compat.py validate` flags this).
- Every hook must name a compatible meat whose opening does not repeat the hook's beat.
- Evidence for attention/first-seconds/salience: query `evidence/evidence.json` by principle.
