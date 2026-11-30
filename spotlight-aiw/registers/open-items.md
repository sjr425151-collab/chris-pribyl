# Open-Item Register

Owner: `F` Founder, `E` engineering, `C` counsel. **Blocking** names the gate it blocks.

| ID | Item | Owner | Blocking | Status |
| --- | --- | --- | --- | --- |
| OPEN-001 | No dedicated repository; AIW lives in the KINFORM repo | F | P2 | Open (FD-002, AUTH-003) |
| OPEN-002 | ID namespace collision with other Spotlight projects' AUTH/DEC/OPEN IDs | E | — | Mitigated: AIW IDs are namespaced in prose; qualify cross-project IDs |
| OPEN-003 | No provider evidence at grade V: provider domains are blocked by the session network policy | F/E | G1 | Open (FD-015) |
| OPEN-004 | GHL Voice AI facts unverified: price model ($0.045 vs $0.06/min conflict), concurrency, latency, retention, API completeness (voice selection reported UI-only) | E | ADR-009 | Open (P1) |
| OPEN-005 | Spotlight's current GHL agency plan and SaaS-mode configuration unknown to engineering | F | P1 | Open (FD-009) |
| OPEN-006 | Resend connector returns a permissions error | F | P4 | Open (reconnect when needed) |
| OPEN-007 | No CI for `spotlight-aiw/` (a root workflow would run against KINFORM) | E | P2 | Open (AUTH-003) |
| OPEN-008 | Spotlight's own A2P capacity (6,000 segments/day) is Founder-reported, not verified; irrelevant to tenant traffic but relevant to any owner-notification SMS | F | P4 | Open |
| OPEN-009 | marketing-web `CLAUDE.md` §0 calls `chris-pribyl` a read-only historical source for that project; this session was assigned a branch here | F | G0 | Open (FD-022) |
| OPEN-010 | `spotlight-client-portal` is a **public** repository with detailed security design docs (also flagged by marketing-web as out of its scope) | F | — | Open (informational; not AIW scope) |
| OPEN-011 | WCS schema is a draft; it needs P2 contract-WP review | E | G2 | Open |
| OPEN-012 | Workflow engine choice | E | G2 | Open (ADR-006) |
| OPEN-013 | Owner-notification channel during the trial (email/app vs SMS) depends on counsel and A2P | F/C | P4 | Open (CDR-006) |
| OPEN-014 | Real per-tenant call-minute distribution unknown; the allowance is set from assumptions | E | P6 | Open (V5) |
