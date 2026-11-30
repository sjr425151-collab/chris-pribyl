# STATUS: EverStaff (SLM-AIW-001)

- **Phase:** P0 complete; P1 sandbox **prepared**, held at the credential/Founder boundary (AUTH-002).
- **Directions:** DIR-002, DIR-003, DIR-004. Starter plan; no upgrade.
- **Branch:** `claude/spotlight-ai-workforce-foundation-b73lk3` (`spotlight-aiw/` only).

## Done (all offline; nothing has been sent to GHL or Stripe)
- **Founder setup procedure:** screen-by-screen, in [docs/15](docs/15-founder-setup-procedure.md).
- **FD-033 requirements:** mapped and implemented in the Ops Monitor:
  - deterministic ticks and a tenant-scoped, read-only API
  - hash-chained incident log
  - bounded retries, escalation, and UNKNOWN for stale telemetry
  - heartbeat and watchdog
- **Independent suspension CLI.**
- **FD-032 commercial processor:** hint → API re-read → authorization; fails closed; immediate revocation.
- **Economics v2:** contribution margin, operating margin and net profitability kept distinct; trial, conversion, CAC, payback and cash simulation; earlier "10 tenants" claim corrected.
- `npm run check` → 22 specs valid, manifests valid, **84 tests pass**.

## Waiting on Founder
- docs/15 steps 1–9 (sub-account inventory, Voice AI/Snapshot checks, master + t0, Private Integration Token via the secure form, wallet)
- FD-034, FD-035, FD-036

## Next
After the step 9 confirmation: AUTH-002 S3–S6 and S8 on t0 only.
