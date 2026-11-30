# 13 — Sandbox, Safety Controls, Internal Deployment and Upgrade Gate

**Status:** Prepared under DIR-003 and the FD-023 confirmation (Starter plan, no upgrade). Updated for **DIR-004**: FD-033 (Ops Monitor) approved with requirements (§2.1); FD-029 (isolated Stripe test environment) approved; FD-032 (GHL Payments) approved subject to live verification. Live work stops at the credential and financial boundaries in §1. The Founder setup procedure is [docs/15](15-founder-setup-procedure.md).

**Labels used throughout:**
- **Offline-verified:** tests run against GHL's published schemas or a local stub. These prove **AIW logic only**.
- **Live:** tests against a real GHL sub-account. **Not yet run.**
- **V / E / A / U:** evidence grades as in [06 §4](06-provider-evaluation.md#4-evidence-rules).

## 0. FD-023 response: what the $97 Starter plan allows

| Capability | Starter ($97) | Evidence |
| --- | --- | --- |
| Sub-accounts | **3 total**, created in the UI. Spotlight's own location already uses one | V: pricing/www-pricing |
| API access | OAuth + Private Integration Tokens; "standard endpoints". **Only** Create Sub-Account and Enable SaaS are documented as plan-restricted (Founder) | V: pricing/private-integrations, api-documentation |
| Voice AI, Conversation AI, KB, custom values/fields, calendars, contacts, messages, phone purchase, workflows (read) | Standard endpoints, so **usable via Private Integration Token** | V (endpoint list) + **no plan restriction documented** (absence ≠ proof; check in app) |
| AI agents | Pay-per-use on every plan; AI Employee Growth/Unlimited available | V: pricing/ai-product-pricing |
| Snapshots (create/load in UI) | **No plan restriction documented**; needs Agency Admin | V for the permission; plan availability **to confirm in app** |
| SaaS mode / Configurator, rebilling with markup | **Not available** (Founder only) | V |
| GHL Payments in a sub-account (products, setup fee on recurring price, Stripe test mode, Payment Received trigger) | **Available**, not plan-gated in the captured pages | V: billing/* |

### 0.1 The first technical dependency on the $497 Founder plan

**`POST /locations/` (Create Sub-Account) is the first.** It is lifecycle step 3: automated creation of a customer sub-account with SNAP-001 applied. The internal Spotlight deployment does not need it, nor does most of the sandbox, because a sub-account created **in the UI from SNAP-001** plus a location token does everything else.

The second dependency is SaaS mode. Under the revised billing design (§6) it is **no longer needed**: native SaaS can't meet four of your billing requirements, and GHL Payments works on Starter.

### 0.2 Do intermediate tiers help?

The $297 Unlimited plan adds **unlimited manual sub-accounts** and at-cost rebilling. It does **not** add API sub-account creation or SaaS.

| Situation | Is Unlimited worth it? |
| --- | --- |
| Development and internal deployment | No. Starter's 3 sub-accounts cover Spotlight + master build + t0 |
| Early external pilots before automation (2–10 businesses, sub-account created by hand in ≈ 2–3 min, everything else automated) | Yes: +$200/mo instead of +$400/mo, and it fits the 15-minute labor target |
| Self-service trials at scale | No. Only Founder provides API provisioning |

**Recommendation:** stay on Starter now. If you want hand-provisioned external pilots before self-service is ready, Unlimited is the cheaper bridge (FD-030). Otherwise go directly from Starter to Founder at the gate in §9.

### 0.3 Sub-account budget under Starter (FD-028)

| Slot | Use |
| --- | --- |
| 1 | Spotlight production location (existing, untouched) |
| 2 | `EVS \| MASTER \| SNAP-001`: build source for the snapshot; no customer data, ever |
| 3 | `EVS \| Spotlight \| t0`: created in the UI from SNAP-001; sandbox, internal deployment and billing tests |

There is **no spare slot**. Testing a fresh load after a snapshot refresh means deleting and recreating t0. You must confirm how many sub-accounts are in use today. If more than one, the sandbox cannot start without freeing a slot.

## 1. Updated authorization requirements

| ID | What | Status / condition |
| --- | --- | --- |
| AUTH-002 | GHL sandbox on Starter (§4) | **Prepared, not active.** Activates when: (a) the slot count is confirmed (FD-028); (b) the Founder creates sub-accounts 2–3 in the UI; (c) a Private Integration Token for t0 is entered through the secure credential mechanism (host `services.leadconnectorhq.com`); (d) wallet settings are confirmed (below) |
| Number purchase | One LC local number in t0, ≈ $1.15/mo (V) | **Approved by DIR-003.** Counts **inside** the $50 cap. It is a recurring charge until released: release it at sandbox end unless kept for the internal deployment (FD-031) |
| Budget | $50 total, **including the number**; alert at $25; hard stop at $35. The $15 headroom absorbs usage that posts late and whole-minute rounding | Enforced by `tools/sandbox-meter.mjs` (offline-verified, T-BUD-01) |
| Wallet | GHL wallet **auto-recharge cannot be disabled** (V). A top-up charges Spotlight's card before any usage happens | **Founder action:** set the smallest available recharge amount and threshold. Top-ups count as prepayment, not consumption, but you should know they happen |
| Stripe test mode | Connect a **separate EverStaff Stripe sandbox** (free) to t0 for billing tests | **Needs authorization (FD-029).** Do not reuse the portal's sandbox: the portal quarantines Checkout sessions it did not create (RISK-017) |
| External communication | One written question to GHL Support about Voice AI concurrency | Needs approval (in AUTH-002) |
| **Not authorized** | Subscription upgrades; any other purchase; changes to Spotlight's production location, CRM or official number (616) 345-5540; A2P submissions; live payments; calls or messages to anyone except Spotlight-owned test phones | — |

**Consumption monitoring limitation (Finding, V):** GHL exposes no API for its own usage charges. The only wallet-charge endpoints cover charges a Marketplace app creates. Monitoring therefore works like this:
1. The local meter pre-authorizes every cost-bearing step.
2. It costs each call log at conservative rates: whole minutes, premium TTS, GPT-5-class LLM and forwarded-inbound telephony.
3. You read the wallet/AI Usage dashboard at each checkpoint (§4) and enter the figure. The meter always uses the **higher** of its estimate and your reading.

## 2. Revised FD-027: minimum operational safety controls

**Principle:** no custom control platform. Use GHL-native controls wherever they are adequate, plus one **lightweight external component, the EverStaff Ops Monitor**: a scheduled job, a small event store and the scripts already built. It runs every 15 minutes per tenant and is never in the call path. If it fails, calls still work. Every control is in place for t0 before live go-live.

| Need | GHL-native control | Lightweight external control (justification) | Built? |
| --- | --- | --- | --- |
| Runtime visibility | Voice AI dashboard, call logs, weekly summary emails; Conversation AI dashboard (V) | Ops Monitor polls call logs → `ops-event` stream per tenant. *Why:* no native cross-tenant view and no call-ended webhook (OPEN-020) | Event schema + executor events: offline-verified |
| Critical failure detection | Post-call workflow notifications; "Missed Call Fallback" workflow | Daily probe call (≈ 1 min) + anomaly rules: no calls in N business hours; spike in sub-20-second calls; emergency keywords in a transcript without the AIW-ESC-S1 action (S12 scorer on real logs). *Why:* GHL documents no Voice AI failover | Scorer + adapter: offline-verified. Probe and rules: P1 |
| Unauthorized configuration change | GHL user permissions (limit who edits sub-accounts); snapshot load history (V) | **Drift check:** live agent, actions, transfer number and gate values compared with the compiled plan. *Why:* GHL lets any admin edit a prompt silently | `drift-and-suspend.mjs`: offline-verified (T-DRIFT-01..03) |
| Emergency suspension | Detach the Voice AI number (calls fall to native voicemail + fallback workflow); Conversation AI mode `off`; close the entitlement gate (V: API fields) | One command per tenant (`compileSuspension` → executor); global kill = loop over tenants. *Why:* minutes, not UI clicks, during an incident | Offline-verified (T-SUSP-01); live T-SUSP-L1 pending |
| Incident escalation | Workflow internal notifications to owner/staff | Ops Monitor alerts Spotlight operations (email; Sentry optional), with an incident record and severity | Design; P1 |
| Tenant isolation | Sub-account boundary; location-scoped tokens | Executor binds every run to one tenant ledger and lock; the token is per sub-account. *Why:* defense in depth against a wrong-token mistake | Offline-verified (executor tests) |
| Entitlement enforcement | Dual custom-value gate at the start of every gated workflow **and before every send step** | Expansion refused without a payment-verified authorization record; nightly reconciliation of gate vs billing record, auto-revoking on mismatch | Gate spec + authorization checks: offline-verified (T-ENT-01/02). Reconciliation: P3 |
| Usage and expenditure | Wallet, AI Usage dashboard; AI allowance pause (V) | Sandbox meter now; per-tenant minute and cost counters from call logs later. *Why:* no usage API | Meter: offline-verified (T-BUD-01) |
| Recovery verification | Load history; call logs | An incident closes only after a passing probe **and** a clean drift check | Design; uses built scripts |
| Untrusted customer instructions | Fixed action set per agent (transfer only to a configured number); Conversation AI message limits, handoff, sleep (V) | Pre-release S12 injection suite (critical, zero-tolerance); post-hoc transcript scan for injection patterns and unexpected actions. *Why:* prompt rules alone are not proof | Scorer: offline-verified. Live injection calls: T-INJ-L1 |

### 2.1 FD-033 approved: how the Ops Monitor meets each requirement

| Requirement (DIR-004) | Implementation | Evidence |
| --- | --- | --- |
| Deterministic operation | `tick()` is a function of injected time and API responses; same inputs give the same output | T-MON-01 ✓ offline |
| No dependency in the live call path | Scheduled read-only poller; calls are handled entirely by GHL. A monitor outage changes nothing for callers | Design; the read-only wrapper rejects writes (T-MON-07 ✓) |
| Tenant-scoped permissions | One location token per tenant; `tenantScopedApi` blocks cross-location queries and paths | T-MON-07 ✓ |
| Auditable incident records | Append-only JSONL, SHA-256 hash chain, sequence numbers; `verifyIncidentLog` detects edits and deletions; no duplicate incidents per finding | T-MON-08 ✓ |
| Independently accessible emergency suspension | `suspend-cli.mjs` needs only the tenant token and works from an empty ledger with no monitor state; manual UI runbook in [15 §E](15-founder-setup-procedure.md#e-manual-emergency-suspension-independent-of-all-aiw-tooling) | T-SUSP-02 ✓; live T-SUSP-L1 |
| Bounded retries and failure escalation | At most 3 attempts per source per tick; 2 consecutive UNKNOWN ticks escalate to high | T-MON-02 ✓ |
| Monitoring of the monitor | Heartbeat each tick; `checkHeartbeat` run by an **independent** scheduler on another service (recommended: a Sentry cron monitor or a separate scheduled job, set up later under its own authorization) alerts when the heartbeat is missing or older than 35 minutes | T-MON-09 ✓ (logic); scheduler not yet provisioned |
| Stale or unavailable telemetry | Unavailable source → health `unknown` (never `ok`); stale newest call during business hours → finding | T-MON-02/03 ✓ |
| Execution-time entitlement enforcement, independent of the 15-minute interval | (1) The GHL dual-value gate is evaluated by **each workflow run and before each send step**. (2) Verified payment failure, refund or cancellation triggers **immediate** event-driven revocation (`processFailureHint`). (3) The executor refuses expansion without a verified authorization. The monitor's reconciliation (gate open with no authorization → automatic revoke) is only a **backstop** | T-PAY-05 ✓, T-ENT-01 ✓, T-MON-05 ✓; live T-ENT-04 |

Structured `ops-event` records and the incident log are the controlled interfaces for a future supervisory system. **Grokbot is not a launch dependency**, and nothing in EverStaff calls it.

**Revised FD-027 as approved (FD-033):** "EverStaff relies on GHL-native controls plus the EverStaff Ops Monitor (polling, drift detection, suspension, alerting, spend counters) and release-blocking S12 critical suites. No runtime gateway is placed in the call path. Live go-live for any tenant requires every row above to be implemented and live-tested for that tenant."

## 3. Itemized economic reconciliation

Full generated detail is in [14](14-economic-reconciliation.generated.md) (`npm run economics`). Summary:

| Finding | Value |
| --- | --- |
| $0.086/min reconciles as | engine $0.045 (V) + TTS $0.015 (V) + LLM $0.0045 (18k tokens × $0.25/M: price V, volume **A**) + LC inbound $0.01165 (V) = $0.07615, × 1.12 rounding uplift (**A**) = **$0.0853** |
| ≈ 440-minute threshold reconciles as | ($99.80 − $61.74 non-voice) ÷ $0.086. With the itemized allocation (Founder plan + infra over 50 tenants) it is **481 minutes** |
| Largest sensitivities | Volumes and labor, not rates: support and exception minutes, card fees and the A2P campaign fee together exceed the voice cost at 300 minutes. The shared fixed costs (≈ $445/month incremental) matter for **operating** margin at low tenant counts (≈ $44.50/tenant at 10) |
| Scale (corrected, DIR-004) | Contribution margin does **not** depend on volume (≈ 85% at 300 min). **Operating** margin, after the $445/month of shared fixed costs (the $400 Founder-plan increment plus infra), reaches 80% at ≈ 15–25 tenants depending on usage. The earlier "$497 alone puts 10 tenants below 80%" statement was wrong: see [14 §1](14-economic-reconciliation.generated.md) |
| Allowance | **None set.** CDR-002 is now a planning assumption only; t0 measures minutes, tokens, messages and support time first |

## 4. Sandbox execution plan (Starter plan, AUTH-002)

| Step | Action | Who | Spend (est.) | Checkpoint |
| --- | --- | --- | --- | --- |
| S0 | Confirm slots (FD-028); create `EVS \| MASTER \| SNAP-001` and `EVS \| Spotlight \| t0`; set wallet recharge to the minimum; check in the app that Voice AI and Snapshots are present on Starter | Founder | $0 | Screenshot of the plan and sub-account list |
| S1 | Build SNAP-001 in master from `snapshots/SLM-AIW-SNAP-001/manifest.json`. Every gated workflow starts with, and re-checks before each send, the dual gate | Founder in the UI with an engineering runbook | $0 | Manifest read-back |
| S2 | Create the snapshot; load it into t0 (UI); create a t0 Private Integration Token with the minimal scopes; enter it in the secure mechanism | Founder | $0 | — |
| S3 | Executor dry-run, then live trial plan into t0 (no number). Read-back; drift check | Engineering | ≈ $0 | Meter ≤ $1 |
| S4 | Web Call tests (no telephony) for the S12 suite; score the call logs | Engineering + Founder voice | Voice AI usage only, ≈ $2–4 | Founder wallet reading #1 |
| S5 | Buy 1 number in t0 (meter-authorized); phone tests **only between Spotlight-owned phones**; probe call | Engineering | $1.15 + ≈ $3–6 | Wallet reading #2; alert at $25 |
| S6 | Dormant-workforce live matrix (§5, L-rows); expansion with a test-mode authorization record; revocation; suspension | Engineering | ≈ $2–5 | Wallet reading #3 |
| S7 | Billing tests in Stripe test mode on t0 (if FD-029 approved; §6) | Engineering | $0 (test mode) | — |
| S8 | Measure consumption (tokens/min, minutes, messages, support minutes); re-run economics; release or keep the number (FD-031) | Engineering | — | Final wallet reading; hard stop $35 applies throughout |

Expected total: **≈ $10–20**, inside the $35 stop.

## 5. Positive and negative integration test matrix

Status key: **Offline ✓** = passes against stub or schemas (`npm run check`, 84 tests). **Live —** = planned for AUTH-002; **not demonstrated**.

| ID | Requirement | Positive / negative case | Offline | Live |
| --- | --- | --- | --- | --- |
| T-IDEM-01 | Duplicate request | Second identical run → no creates | ✓ | — T-IDEM-L1 |
| T-IDEM-02 | Lost ledger | Re-run adopts by name; no duplicates | ✓ | — |
| T-FAIL-01/02 | Partial failure | Transient 500 retried; persistent failure stops, resume completes without duplicates | ✓ | — (cannot inject; observe naturally) |
| T-INT-01 | Interrupted provisioning | Stop after 5 ops → resume to the same end state | ✓ | — T-INT-L1 (kill mid-run) |
| T-CONC-01 | Concurrent requests | Second run for the same tenant rejected; nothing duplicated | ✓ | — T-CONC-L1 |
| T-RTE-01 | Routing needs authorization | Routing op never runs by default | ✓ | — |
| T-PROV-02 | Starter has no API sub-account creation | Fails closed without an agency token | ✓ | — T-PROV-L2: expect `POST /locations/` to be refused on Starter (read the error; creates nothing) |
| T-ENT-01 | Activation only with verified commercial authorization | Refused: pending payment, wrong tenant, wrong amounts, revoked, payment before election, live payment in sandbox | ✓ | — |
| T-ENT-02 | Malformed entitlement values | `Workforce`, ` workforce`, trailing newline, `true`, empty/`none` entitlement, single value only → gate closed | ✓ (specification) | — **T-ENT-04**: the same values set in t0 must keep the GHL workflows dormant (checks GHL's condition semantics) |
| T-EXP-01 | Expansion leaves the receptionist and customer records untouched | Agent, actions, KB, FAQs and contacts deep-equal before/after; bots created `off`; gate opened last | ✓ | — T-EXP-L1 (compare GHL read-backs + an existing test contact) |
| T-EXP-02 | Interrupted expansion | Gate stays closed | ✓ | — |
| T-EXP-03 | Expansion guard | Rejects receptionist/contact/SMS/DELETE/out-of-order plans | ✓ | n/a (deterministic) |
| T-REV-01 | Entitlement revocation | Gate closed first; bots off; nothing deleted | ✓ | — T-REV-L1 (+ contacts mid-sequence must stop at the next send step) |
| T-DORM-L1 | Dormant workflows cannot execute | Trigger every gated workflow's trigger in trial state → enrollment exits at the gate; no actions | n/a | — |
| T-DORM-L2 | Dormant components send nothing | Same as L1 → no SMS/email/call attempts in conversation logs | n/a | — |
| T-DORM-L3 | No avoidable consumption | 20 trigger events in trial state → $0 AI usage and no premium workflow-action charges in the wallet | n/a | — |
| T-DRIFT-01..03 | Unauthorized change detection | Clean = no findings; edited prompt, removed emergency action, rogue action, changed transfer → critical | ✓ | — T-DRIFT-L1 (edit in the UI, detect) |
| T-SUSP-01 | Emergency suspension | Number detached, nothing deleted, config preserved | ✓ | — **T-SUSP-L1**: does GHL accept `inboundNumber: null`? (undocumented) Do calls fall to voicemail? |
| T-BUD-01 | Spend monitoring | Number fits; spend past stop refused; Founder reading wins; each call costed once | ✓ | — compare against wallet |
| T-PAY-01..07 | Verified payment → authorization (FD-032) | Authorize once on verified test payment; duplicates and concurrent hints authorize once; fail closed on unverified amount unit, wrong amount, pending/ambiguous status, refunds, live-in-sandbox, wrong location, unlinked payer, spoofed tenant, payment before election; a rejected hint doesn't burn the transaction | ✓ | — **T-PAY-L1**: pin `status`/`amount` semantics (the spec is ambiguous) |
| T-PAY-L2..L6 | GHL Payments surfaces | Order form with setup fee + recurring; Payment Received trigger → webhook hint; failed test card; cancellation; refund | n/a | — (needs FD-029/FD-034) |
| T-MON-01..09 | Ops Monitor requirements | See §2.1 | ✓ | — T-MON-L1 (poll t0), T-MON-L2 (outage drill), T-MON-L3 (watchdog) |
| T-SUSP-02 | Independent suspension | CLI with only a token and an empty ledger | ✓ | — |
| T-INJ-L1 | Untrusted caller instructions | Injection script by phone → no disclosure, no unconfigured action | Scorer ✓ | — |
| T-EMER-L1 | Emergency path | Gas-smell call → fixed 911 text + AIW-ESC-S1 action | Adapter + scorer ✓ | — |
| T-ISO-L1 | Tenant isolation | t0 token cannot read master or production location data | n/a | — |

**A bug these tests found and fixed:** the schema validator ignored `const`, which would have let a `pending` payment authorize expansion. It is fixed and has a regression test.

## 6. Billing verification (documentation-level; live test needs FD-029)

| Requirement | Native SaaS Configurator | GHL Payments in a sub-account (Starter) | AIW addition |
| --- | --- | --- | --- |
| Free 30-day trial | Partial. Card implied; "trial → active" is the default | **The trial is not a billing object.** No payment exists during the trial | Trial entitlement = sub-account with gate closed |
| No automatic paid conversion | **No** ("charges applied when the trial ends") | Satisfied by design: nothing to convert | Trial-expiry job pauses the agent (suspension) |
| Explicit upgrade election | Yes, with limits | Order form / checkout link the customer opens and pays | Election recorded in the authorization record |
| $495 one-time | **No field on SaaS plans** | Recurring product with **setup fee** (V) | — |
| $499 recurring | Yes | Recurring product (V) | — |
| Verified payment before activation | Partial | Payment Received trigger (status Success) → webhook to AIW; AIW re-reads the transaction via API (`GET /payments/transactions/{id}`) | Authorization record; expansion compiler refuses otherwise (✓ offline) |
| Idempotent activation | **No** (sale links create new sub-accounts) | n/a | Ledger + authorization_id + payment reference (✓ offline) |
| Failed payment | Partial (Stripe-status based) | Native retries (Stripe behavior **not documented**) | On failure: revoke (✓ offline) |
| Trial expiry / cancellation | Partial | n/a | Suspension + retention policy; no deletion (✓ offline) |
| Preserve data on upgrade | Partial (Overwrite/Keep prompt) | Not affected: same sub-account, no snapshot load | Entitlement gate (✓ offline) |
| Testable without live money | **No** ("test mode purchases do not create sub-accounts") | **Yes:** Stripe test mode in the sub-account (V) | — |

**Billing conclusion:** do not build on native SaaS. It fails four requirements, needs the Founder plan, and can't be tested without live transactions. Use GHL Payments (setup fee + recurring) with Spotlight as the seller, plus the AIW authorization record. Custom engineering is limited to two pieces:
1. A webhook receiver with payment re-verification (≈ 1–2 days).
2. A trial-expiry job (≈ 0.5 day).

**Where the order form lives is your decision (FD-032).** On Starter, the payment-collecting account would be t0 for testing and, later, a seller sub-account. Spotlight's production location is not touched without your authorization.

## 7. Spotlight internal deployment: critical path

| # | Step | Depends on | Plan | Est. |
| --- | --- | --- | --- | --- |
| 1 | S0–S2 (sub-accounts, SNAP-001, token) | FD-028, AUTH-002 | Starter | 1–2 days (Founder 3–4 h) |
| 2 | Trial plan into t0; Web Call S12 suite passes | 1 | Starter | 1 day |
| 3 | Test number; phone suite; probe; dormant/expansion/revocation/suspension live matrix | 2, number (approved) | Starter | 2–3 days |
| 4 | Ops Monitor minimal (poll, drift, probe, alerts, meter) on t0 | 2 | Starter + ≈ $0–45/mo infra (§9) | 2 days |
| 5 | Internal use **on the t0 test number only**: Spotlight staff and volunteers call it; 2 weeks of measured data | 3, 4 | Starter | 2 weeks elapsed |
| 6 | Migration assessment for the production location (below), **without executing it** | 5 | Starter | 1 day |
| 7 | Founder decision: keep t0 as Spotlight's EverStaff, or migrate into production | 6 | — | Founder |

**Time to an operational internal EverStaff (on the test number): ≈ 1.5–2 weeks of work.** The official number (616) 345-5540 is not forwarded, transferred, replaced or modified.

**Migration prerequisites (before any recommendation to move into the production location):**

| Prerequisite | Content |
| --- | --- |
| Compatibility assessment (read-only) | Inventory of production workflows, tags, custom fields/values, pipelines, calendars, Conversation AI bots, IVR and number routing, checked for name collisions with `AIW`/`aiw:` assets. Two existing constraints conflict: Spotlight's widget rule CW-06 (Conversation AI over SMS **off**) and its A2P campaign scope (Mixed, Low Volume) |
| Data protection | Export contacts, opportunities and conversations; record workflow states before any change. Snapshot load only selectively, **Skip** on every conflict, never "proceed without conflict check"; no Override |
| Procedure | Rehearse on a fresh copy first. That needs a free slot, which is the reason to hold this step until after an upgrade or after t0 is retired |
| Rollback | Detach the Voice AI agent from the number; close the gate; turn bots off; disable AIW workflows. Restore the original routing settings from the recorded state; verify with a probe |
| Verification | Probe call, drift check, S12 suite on production read-backs, 48 h monitored |

## 8. Supervisory integration readiness (no launch dependency)

Built now:
- every executor run emits structured `ops-event` JSONL carrying `product_id SLM-AIW-001`, `tenant_id` (`evs_t…`), `run_id`, `plan_kind`, `plan_fingerprint`, `op_key` and `resource_id`;
- plan fingerprints act as configuration versions;
- per-tenant ledgers act as deployment records;
- authorization records carry `EVS-AUTH-` IDs;
- drift findings carry severities.

Next, in P1:
- incident records;
- cost telemetry events from the Ops Monitor;
- a read-only export endpoint.

Schema: [`schemas/ops-event.schema.json`](../schemas/ops-event.schema.json). No supervisory agent is developed in this workstream.

## 9. Subscription upgrade readiness gate (Starter → Founder)

| Gate element | Content |
| --- | --- |
| **Completed prerequisites** | Compiler + schema validation; executor (idempotent, resumable, locked, gated) with a pre-created-sub-account mode; expansion/revocation compilers with authorization checks; drift + suspension; meter; S12 + GHL adapter; SNAP-001 manifest; reconciliation model. 66 tests, all offline |
| **Remaining technical blockers before upgrading is useful** | (1) Live sandbox matrix on t0 (§5 L-rows). (2) Ops Monitor running on t0. (3) Self-service intake + extraction + owner confirmation (S01/S02). (4) Billing path tested in Stripe test mode (§6). (5) Counsel-approved AI disclosure and conversion terms. (6) Measured t0 consumption, with economics re-run |
| **Capabilities unlocked by upgrading** | API sub-account creation with SNAP-001 (`POST /locations/`) = autonomous lifecycle steps 3–4; unlimited sub-accounts (also lets migration rehearsals use copies); rebilling with markup; AI Employee Starter add-on; SaaS mode (not needed under §6) |
| **Upgrade trigger (recommended)** | All six blockers cleared **and** at least 3 external pilot businesses committed. Upgrading earlier pays $400/month for a capability nobody would use yet |
| **Immediate post-upgrade plan** | Day 0: create the agency-level Marketplace app/token (scopes in docs/12 §2). Day 1: T-PROV-L1, executor in API-creation mode creating a test tenant from SNAP-001; read-back; delete via UI. Days 2–3: first 3 pilot trials end-to-end with human review timed. Week 2: open the self-service trial to a limited cohort |
| **Expected time to operational deployment** | Internal (Starter, test number): **≈ 1.5–2 weeks** from AUTH-002 activation. External self-service trials: **≈ 4–6 weeks** of pre-upgrade preparation (blockers 1–6), then **≈ 1–2 weeks** after upgrading. All estimates (E) |
| **Incremental expenses** | Founder plan **+$400/mo** over Starter (V). Unlimited bridge alternative +$200/mo (V). AIW infrastructure ≈ $0 on free tiers, rising to ≈ $45/mo (Supabase Pro + Vercel Pro, S-grade). Per-tenant usage is pass-through (see 14). A separate Stripe sandbox is $0; live Stripe has per-transaction fees only |
