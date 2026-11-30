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
| OPEN-011 | WCS schema is a draft; it needs P2 contract-WP review | E | G2 | **Superseded** by `schemas/business-profile.schema.json` (ADR-011) |
| OPEN-012 | Workflow engine choice | E | G2 | **Resolved** by ADR-011 (GHL workflows; simple job queue for provisioning) |
| OPEN-013 | Owner-notification channel during the trial (email/app vs SMS) depends on counsel and A2P | F/C | P4 | Open (CDR-006) |
| OPEN-014 | Real per-tenant call-minute distribution unknown; the allowance is set from assumptions | E | P6 | Open (V5) |
| OPEN-015 | Voice AI phone concurrency: GHL publishes no ceiling ("not a guarantee of unlimited") | E/F | Launch SLA | Open: written question to GHL (AUTH-002 item 7) or load test |
| OPEN-016 | SaaS Configurator: no-card trial, $495 setup + $499 recurring, explicit authorization, overage | E | FD-026 | Open (P1, docs/12 §6.1) |
| OPEN-017 | Vendored GHL OpenAPI commit is dated 2026-06-19; help pages are newer | E | — | Open: re-pull before P1; sandbox results win |
| OPEN-018 | GHL pages conflict on the 5% pass-through markup trigger and on A2P monthly fees ($10 vs $10.50) | E | Cost model accuracy | Open (check against a wallet transaction in P1) |
| OPEN-019 | Snapshot handling of users/team members and published-vs-draft state of workflows not documented | E | SNAP-001 runbook | Open (P1 test) |
| OPEN-020 | No GHL webhook event for Voice AI call completion | E | Monitoring design | Mitigated: `callEndWorkflowIds` workflow → webhook, plus call-log polling |

| OPEN-021 | Snapshot and Voice AI availability on Starter not documented either way | F | AUTH-002 S0 | Open: 2-minute in-app check |
| OPEN-022 | Conversation AI create: how the location is passed (the stub assumes a header) | E | T-EXP-L1 | Open |
| OPEN-023 | Stripe retry and dunning behavior in GHL Payments not documented | E | P4 | Open |

| OPEN-024 | Knowledge-base OAuth scope names are undocumented (neither the spec nor Scopes.md names them) | E/F | docs/15 step 6 | Open: the Founder reports the UI labels |
| OPEN-025 | `GET /payments/transactions/{id}`: `status` typed object, example string; `amount` units unstated | E | FD-032 verification | Open: T-PAY-L1 |
| OPEN-026 | Whether GHL's "Connect with Stripe" can select a Stripe sandbox | E/F | S7 | Open: docs/15 §A Option A attempt |

Status changes: **OPEN-003** resolved for GHL (V-grade captures), still open for Stripe pricing. **OPEN-004** resolved (Voice AI facts captured; voice selection *is* API-settable via `voiceId`, contrary to the earlier snippet). **OPEN-005** moved to FD-023.
