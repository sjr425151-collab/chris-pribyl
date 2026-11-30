# STATUS: EverStaff (SLM-AIW-001)

- **Phase:** P0 Foundation complete for review. P1 sandbox **prepared, not active**. **Directions:** DIR-002 (GHL-first), DIR-003 (review and sandbox), FD-023 (Starter plan, no upgrade).
- **Branch:** `claude/spotlight-ai-workforce-foundation-b73lk3` (`spotlight-aiw/` only).

## Done (all offline; nothing has been sent to GHL)
- docs/13: Starter-plan analysis, authorizations, revised FD-027, sandbox plan, test matrix, internal path, upgrade gate.
- docs/14: generated itemized economics.
- Built:
  - executor (idempotent, resumable, locked, gated; Starter pre-created-sub-account mode)
  - expansion and revocation compilers with authorization checks
  - entitlement gate specification
  - drift detection and suspension
  - sandbox spend meter
  - ops-event schema
  - local GHL stub for integration tests
- `npm run check` → 22 specs valid, manifests valid, **66 tests pass**.
- A bug found by the tests is fixed: the validator now enforces `const`.

## Blocked on Founder
FD-028 (sub-account slots), FD-033 (revised FD-027), FD-029 (Stripe sandbox), FD-032 (billing design), and the AUTH-002 activation conditions (sub-accounts + Private Integration Token + wallet setting).

## Next (after activation)
Sandbox S0–S8 (docs/13 §4) → internal EverStaff on the t0 test number → measured economics → upgrade gate.
