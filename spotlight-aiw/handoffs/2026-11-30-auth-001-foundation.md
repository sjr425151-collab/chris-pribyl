# Handoff — 2026-11-30 — AUTH-001 foundation

- Authorization: AUTH-001 (AIW)   Phase: P0   Branch: `claude/spotlight-ai-workforce-foundation-b73lk3`   Last commit: see `git log -1` on this branch   PR: none (not requested)

## Completed (with evidence)
- Inspected the repository and found the unrelated KINFORM app at the root. Work is isolated in `spotlight-aiw/`; no file outside it changed (`git status` at commit time).
- Read-only inspection:
  - `spotlight-client-portal` (public; cloned anonymously) and `spotlight-marketing-web` (attached read-only, cloned). Nothing was pushed to either.
  - Connector metadata only: 1 Supabase project (portal staging); the Vercel team and 1 project (portal staging); 1 Stripe sandbox account (`livemode:false`); 0 Cloudflare Workers. Resend returned a permissions error.
- Two research sub-agents worked from search excerpts only (provider domains blocked). Notes are in `evidence/2026-11-30-provider-research.md`, graded S/U.
- 13 deliverables written; see README.
- `npm run check`: ✓ 18 skill specs valid; 20 tests pass, 0 fail. `npm run eval:seed`: exit 0 on the good fixtures. The scorer exits 1 on the bad fixtures, and all 6 bad fixtures fail.
- Internal link check: 109 links checked. 12 were broken; they are fixed in this commit, and the check was re-run before commit.

## In progress / not finished
- WCS schema is a draft (OPEN-011). Only AIW-S12 has a built development-time component; the other 17 are specs only.

## Decisions and open items
- ADR-001…010 (ADR-006 and ADR-009 Open); CDR-001…006; FD-001…022; OPEN-001…014; RISK-001…022.

## Risks and blockers
- No V-grade provider evidence (OPEN-003). GHL plan facts unknown (OPEN-005). Conflict with the marketing-web rule that `chris-pribyl` is read-only (OPEN-009 / FD-022).

## Next actions
- Founder: the P-A decisions; activate AUTH-002 and AUTH-003.
- Engineering: WP-P0-M, then the P1 spikes.

## Prohibited actions
None occurred. No deployments, purchases, live Stripe objects, routing changes, customer-data access, external communications, or changes to other repositories or infrastructure.
