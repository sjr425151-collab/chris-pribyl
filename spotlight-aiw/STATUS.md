# STATUS — Spotlight AI Workforce

- **Phase:** P0 Foundation. **Authorization:** AUTH-001 (Active).
- **Branch:** `claude/spotlight-ai-workforce-foundation-b73lk3` (repo `chris-pribyl`, directory `spotlight-aiw/` only).
- **Last commit:** see `git log -1`. The handoff names the commit pushed at the end of the session.
- **Gate:** G0 awaiting Founder review. The P-A decisions are in [registers/founder-decisions.md](registers/founder-decisions.md).

## Done (AUTH-001)
- All 13 deliverables drafted (see the [README](README.md#auth-001-deliverables)).
- 18 skill specs validated by `tools/validate-skills.mjs` (schema plus cross-checks: completeness, dependency cycles, tier rules).
- AIW-S12 pilot: deterministic scorer, release rule, 6 seed scenarios (5 critical) with known-good and known-bad fixtures.
- Unit-economics model with tests.
- Verification: `npm run check` passes (20 tests); `npm run eval:seed` releases on the good fixtures and blocks on the bad ones.

## Not done / limits
- No provider evidence at grade V (OPEN-003): provider domains were blocked by the network policy.
- No CI (OPEN-007). The WCS schema is a draft (OPEN-011).
- No runtime code, deployments, accounts, purchases or communications, all by design under AUTH-001.

## Next actions
1. Founder: answer FD-001, FD-002, FD-015, FD-018, FD-020, FD-021 and FD-022; activate AUTH-002 and AUTH-003.
2. Engineering, after activation: WP-P0-M (repository migration and CI), then WP-P1-01 to P1-04 ([roadmap](docs/11-execution-roadmap.md)).
