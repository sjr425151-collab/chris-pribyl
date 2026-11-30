# Founder Decision and Authorization Register (FD)

Decisions only the Founder can make. Each has a recommendation with evidence. **Blocks** = the gate or phase that cannot proceed without it. Priority: **P-A** answer before G0 exit; **P-B** before P1/P2; **P-C** before pilot/launch.

| ID | Decision | Recommendation | Blocks | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| FD-001 | Accept the AUTH-001 foundation (charter, architecture, governance) | Accept with the open items carried forward | G0 | P-A | Open |
| FD-002 | Dedicated **private** repository `spotlight-ai-workforce` + branch protection | Yes; migrate via AUTH-003 before any P2 code | P2 | P-A | Open |
| FD-003 | Define "standard eligible customer" and excluded industries | Adopt the CR-ACQ-02 exclusion list; US-only; ≤ 1 location; inbound volume ≤ 2,000 min/mo at launch | P4 | P-B | Open |
| FD-004 | Trial channel scope | Voice-first (CDR-006); customer-facing SMS only after conversion and A2P approval | P4 | P-B | Open |
| FD-005 | Trial caps and number model | 250 voice min cap; new LC/runtime number with **conditional forwarding** from the business line; no porting; activation deadline 14 days | P4 | P-B | Open |
| FD-006 | Monthly included usage and overage | ≈ 400 min included + disclosed overage (CDR-002); final numbers after P1 | P6 | P-B | Open |
| FD-007 | When the $499/month starts | At go-live acceptance of the full workforce, not at authorization | P6 | P-C | Open |
| FD-008 | Refund / failed-implementation policy for the $495 | Full refund if go-live acceptance is not reached within 30 days for reasons not caused by the customer | P6 | P-C | Open |
| FD-009 | GHL agency plan facts and an AIW **test sub-account** | Confirm current plan (rebilling with markup reportedly needs SaaS Pro $497, S); authorize a free test sub-account, or approve its cost | P1 | P-B | Open |
| FD-010 | Relationship to the client portal | Separate product, link-out only through P6 (Option A); shared identity later | P4 | P-B | Open |
| FD-011 | Stripe account for AIW | **Separate Stripe account** under Spotlight's Stripe organization; Founder creates products/prices | P4 | P-B | Open |
| FD-012 | Domain for the AIW customer app and email | Separate registrable domain (avoids same-site exposure with the portal) or approved subdomain controls | P4 | P-B | Open |
| FD-013 | Default retention and recording | Transcripts 90 days; recordings off by default; tenant may enable with disclosure | P5 | P-C | Open |
| FD-014 | Loaded labor rate for cost modeling | Confirm $40/h or provide the real rate | Model accuracy | P-B | Open |
| FD-015 | Activate **AUTH-002** (P1 spikes) with budget cap | Activate; $150 cap; allow network access to provider domains | G1 | P-A | Open |
| FD-016 | Engage counsel for the RISK-004 / [08 §4](../docs/08-risk-register.md#4-counsel-questions-to-schedule-before-p5) questions | Yes, scheduled to finish before P5 | G5 | P-B | Open |
| FD-017 | Pilot cohort | First pilot on a Spotlight-owned test line, then ≤ 5 consenting design partners with a written pilot agreement | G5 | P-C | Open |
| FD-018 | How Executive Project Direction input is recorded | Same as marketing-web: authoritative only when the Founder transmits and authorizes it; recorded as a directive in this register | Governance | P-A | Open |
| FD-019 | Card required at trial sign-up? | No (CDR-003) | P4 | P-B | Open |
| FD-020 | Confirm the v1 exclusion of outbound AI voice | Confirm (ADR-010) | P3 | P-A | Open |
| FD-021 | Accept snippet-grade (S) evidence for any interim decision | No — require V-grade for ADR-009 and pricing | G1 | P-A | Open |
| FD-022 | Resolve the marketing-web rule that `chris-pribyl` is read-only (OPEN-009) | Confirm that AIW interim work here is permitted, or direct where it should go | G0 | P-A | Open |

## Additional authorizations that will be needed (not assumed)

| Action | Tier | When |
| --- | --- | --- |
| Network allowlist for provider domains | 2 (environment change) | P1 |
| Sandbox accounts and test numbers (spend) | 2 | P1 |
| New Supabase/Vercel projects for AIW (non-production) | 2 | P2 |
| GHL test sub-account and marketplace app | 2 | P1/P4 |
| Stripe account creation, products, prices | 3 (Founder action) | P4/P6 |
| Live numbers and routing for pilot tenants | 3 | P5 |
| A2P brand/campaign submission per tenant | 4 | P6 |
| Production data access and deployments | 3 | P5+ |
| Publishing any public trial page or marketing claims | 3 | P6 |

## Added for DIR-002 (GHL-first), 2026-11-30

| ID | Decision | Recommendation | Blocks | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| FD-023 | **Answered 2026-11-30: Starter ($97); no upgrade.** Upgrade gate in docs/13 §9. Original question: confirm the current GHL agency plan. API sub-account creation, SaaS mode and AI rebilling need the **Founder plan ($497/mo)** (V) | Confirm. If Spotlight is on $297 Unlimited, authorize the upgrade only when P1 is ready to run | Autonomous provisioning | P-A | Open |
| FD-024 | Tier 3: buy one LC number for the Spotlight tenant #0 test (≈ $1.15/mo + minutes) | Approve with a $20 usage cap | P1 step 4 | P-B | Open |
| FD-025 | How Spotlight's own line goes live (docs/12 §8.1 step 5) | Option A (forward on no-answer to t0) for one week, then Option B (backup agent in the production location) under a production authorization | P2 | P-B | Open |
| FD-026 | Billing path for trial → paid | Decide after the SaaS Configurator check (docs/12 §6.1); keep custom Stripe only for gaps | P4 | P-B | Open |
| FD-027 | (superseded by FD-033) ~~Accept prompt-and-configuration guardrails~~ **Not approved (DIR-003). Revised:** GHL-native controls + lightweight EverStaff Ops Monitor + release-blocking S12 (docs/13 §2) | Approve the revision | Any live go-live | P-A | **Revised — awaiting approval** |

Updates to earlier items:
- **FD-009** is partly answered: plan requirements are now verified (FD-023), and a test sub-account is part of AUTH-002.
- **FD-015** is superseded by the revised AUTH-002 (GHL sandbox, ≤ $50).
- **FD-011** still stands if custom billing is chosen (FD-026).
- **FD-021** is satisfied for GHL: V-grade evidence has been captured.

## Added for DIR-003 / FD-023, 2026-11-30

| ID | Decision | Recommendation | Blocks | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| FD-028 | How many of the Starter plan's 3 sub-accounts are in use today? Can two be dedicated to EverStaff (master + t0)? | Yes, if only the production location exists | AUTH-002 | P-A | Open |
| FD-029 | Create a separate EverStaff Stripe sandbox and connect it to t0 for billing tests | Approve (free; isolates the portal's sandbox) | Billing tests (S7) | P-B | **Approved (DIR-004)**; technical feasibility with GHL uncertain (RISK-029, docs/15 §A) |
| FD-030 | Use the Unlimited plan ($297) as a bridge for hand-provisioned pilots before self-service | Only if ≥ 2 external pilots are wanted before self-service is ready; otherwise go Starter → Founder at the gate | Early pilots | P-C | Open |
| FD-031 | At sandbox end: release the test number, or keep it as Spotlight's internal EverStaff line | Keep if the internal deployment proceeds (≈ $1.15/mo recurring) | S8 | P-C | Open |
| FD-032 | Billing design: GHL Payments (setup fee + recurring) + AIW authorization record, instead of native SaaS | Approve (docs/13 §6) | P4 | P-B | **Approved (DIR-004)**, subject to live verification |
| FD-033 | Approve the revised FD-027 safety architecture | Approve | Live go-live | P-A | **Approved with requirements (DIR-004)**; mapping in docs/13 §2.1 |

## Added for DIR-004, 2026-11-30

| ID | Decision | Recommendation | Blocks | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| FD-034 | If GHL cannot connect a Stripe sandbox (RISK-029): may a new Stripe account in Spotlight's organization be used **test-mode only and never activated** (docs/15 §A, Option B)? | Yes: it is isolated and not a production merchant account while unactivated. The alternative is to defer billing tests | S7 billing tests | P-B | Open |
| FD-035 | When is the $499 recurring charge first collected: with the $495 at election, or at go-live? GHL products support a setup fee plus a trial period on the recurring price (V: billing/order-forms-products), so "at go-live" is implementable | At go-live (FD-007): the order form uses setup fee $495 + recurring $499 with a deferral period that is customer-elected, not a free-trial conversion | Order form build | P-B | Open |
| FD-036 | Independent watchdog host for monitoring the monitor (e.g. a Sentry cron monitor) | Approve when the Ops Monitor is first deployed (Tier 2 setup, ≈ $0 within existing plans; to be confirmed) | Live go-live | P-C | Open |
