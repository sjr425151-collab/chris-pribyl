# STATUS: Spotlight AI Workforce

- **Phase:** P0 Foundation, revised for **DIR-002 (GHL-first)**. **Authorization:** AUTH-001 (Active); DIR-002 binding.
- **Branch:** `claude/spotlight-ai-workforce-foundation-b73lk3` (repo `chris-pribyl`, `spotlight-aiw/` only).
- **Gate:** G0 awaiting Founder review. P-A decisions: FD-001, FD-002, FD-018, FD-020, FD-022, **FD-023 (GHL plan)**, **FD-027**, plus activation of the revised AUTH-002.

## Done
- AUTH-001: 13 deliverables (docs 00–11) and registers.
- DIR-002 response: [docs/12](docs/12-ghl-first-direction.md), covering all 8 immediate priorities.
  - Evidence: GHL OpenAPI coverage (576 operations, commit `0af86a4`) and 122 help-center captures, each with sha256.
- Built and tested (offline, synthetic data only):
  - Front Desk compiler with offline validation against vendored GHL schemas
  - GHL call-log adapter for S12
  - SNAP-001 manifest with its validator
  - revised unit-economics model using V-grade GHL prices
  - 22 skill specs (v0.2.0)
- Verification: `npm run check` → 22 specs valid, manifests valid, 39 tests pass.

## Not done / limits
- No GHL account access. Nothing has been sent to GHL, so payload acceptance is unproven until AUTH-002.
- No CI (OPEN-007). The executor (S11) and the Conversation AI compiler (S22) are not yet built.

## Next actions
1. Founder: FD-023 (plan), then activate AUTH-002 (GHL sandbox, ≤ $50) and supply GHL credentials through the secure mechanism.
2. Engineering: docs/12 §8.1 steps 0–4 (Spotlight as tenant #0).
