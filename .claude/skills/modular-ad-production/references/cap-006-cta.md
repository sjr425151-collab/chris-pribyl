# SLM-ACA-SKILL-006 — Conversion Messaging & CTA Engineering

Each CTA module must answer the five source principles (see `methodology-source.md`), every answer
backed by the brief:

| Principle | Field | Must come from |
|---|---|---|
| What action | `cta.action` | `brief.offer.primary_action` |
| Why | `cta.why` | a verified benefit |
| When | `cta.when` | real timing; omit rather than invent urgency |
| How easy | `cta.ease` | the real number of steps/fields |
| What happens next | `cta.next` | the documented follow-up process |

## Rules
- One action per CTA. Visual of the action (tap → booked slot) before or with the text.
- CTA text is composited, legible at mobile scale, inside safe zones, and on screen long enough to read.
- Offer clarity: the viewer must be able to say what they get by clicking.
- CTA claims follow the same `capabilities_depicted` gate as other modules.
- If the brief has no verified action or follow-up process, the CTA is `concept_only`.
