# Architecture Decision Register (ADR)

Format: context, decision, alternatives, consequences, status. Records are never deleted; reversed decisions are marked *Superseded*.

| ID | Title | Status | Date |
| --- | --- | --- | --- |
| ADR-001 | Interim home: isolated `spotlight-aiw/` directory in `chris-pribyl` | Proposed (applied under AUTH-001) | 2026-11-30 |
| ADR-002 | Portability only where economically justified, with decision triggers | Proposed | 2026-11-30 |
| ADR-003 | Dedicated AIW database and Supabase projects; never share the portal's | Proposed | 2026-11-30 |
| ADR-004 | System-of-record split: AIW owns ownership/consent/audit; GHL owns the tenant's CRM view | Proposed | 2026-11-30 |
| ADR-005 | Configuration over code: Workforce Configuration Spec + versioned templates; no bespoke per-tenant prompts | Proposed | 2026-11-30 |
| ADR-006 | Durable workflow engine | **Open** (P2 prototype) | 2026-11-30 |
| ADR-007 | Development-time skills are separate from runtime capabilities | Proposed | 2026-11-30 |
| ADR-008 | Single action gateway enforces policy outside the model | Proposed | 2026-11-30 |
| ADR-009 | Voice runtime selection | **Open** (P1) | 2026-11-30 |
| ADR-010 | v1 voice is inbound-only | Proposed | 2026-11-30 |
| ADR-011 | GHL-first platform (DIR-002); supersedes parts of ADR-002/003/004/006/008/009 | **Approved** (DIR-002, confirmed DIR-003) | 2026-11-30 |
| ADR-012 | Dormant-workforce snapshot + entitlement gate instead of loading an expansion snapshot into live tenants | **Approved in principle** (DIR-003); must be demonstrated live | 2026-11-30 |
| ADR-013 | Offline validation of every GHL payload against vendored OpenAPI specs | **Approved** (DIR-003) | 2026-11-30 |
| ADR-014 | Billing via GHL Payments + AIW authorization record, not native SaaS mode | **Approved, subject to live verification** (DIR-004) | 2026-11-30 |
| ADR-015 | EverStaff Ops Monitor: the one lightweight external control component | **Approved with nine requirements** (DIR-004) | 2026-11-30 |
| ADR-017 | Commercial events: the webhook is an untrusted hint; truth comes from an API re-read; fail closed on undocumented semantics | Proposed | 2026-11-30 |
| ADR-016 | Dual-value entitlement gate, re-checked before every send step | Proposed (live test T-ENT-04) | 2026-11-30 |

---

## ADR-001
**Interim home.** *Context:* the only writable repository for this session is `chris-pribyl`, whose root holds the unrelated KINFORM app. The marketing-web project used the same interim pattern (marketing-web DEC-001 → DEC-005). *Decision:* all AIW work goes in `spotlight-aiw/`; no file outside it changes; no merge into KINFORM `main`. *Alternatives:* stop until a dedicated repo exists (delivers nothing); write at the repo root (mixes projects). *Consequences:* the root `AGENTS.md` (KINFORM/Next.js) is visible to agents and must be ignored for AIW; CI cannot run (OPEN-007). Ends when AUTH-003 completes. **Conflict noted:** marketing-web `CLAUDE.md` §0 calls `chris-pribyl` that project's read-only historical source. That rule governs marketing-web work, not this new project, but the Founder should confirm (OPEN-009).

## ADR-002
**Portability policy.** Adapters sit behind interfaces ([05 §12](../docs/05-implementation-architecture.md#12-portability)), but a second implementation is built only when a trigger fires: provider price change > 20%; SLO breach for two consecutive months; a compliance requirement; or a measured ≥ 25% unit-cost saving net of switching cost. *Rejected:* multi-provider from day one (cost and complexity without evidence).

## ADR-003
**Separate data plane.** AIW gets its own Supabase projects (staging, production). *Rationale:* the portal allows writes only through SECURITY DEFINER RPCs, has fixed event owners and is not live; sharing it would couple release governance and the blast radius. *Consequence:* any portal integration happens through contracts ([10 §3](../docs/10-portal-and-infrastructure-integration.md#3-portal-integration-options)).

## ADR-004
**System of record.** AIW is authoritative for tenant config, ownership leases, consent evidence, audit and cost. GHL is authoritative for the business's CRM view (contacts, pipeline, calendar), which owners may edit directly. Sync is bidirectional with conflict rules: owner edits in GHL win for business fields; AIW wins for consent and ownership. Drift creates work items.

## ADR-005
**Configuration over code.** A tenant's workforce = template versions × WCS. Template parameters bound customization; bespoke prompt text per tenant is prohibited. *Consequence:* improvements ship to all tenants through template releases with eval gates.

## ADR-006 (Open)
**Workflow engine.** Candidates: Supabase pgmq + pg_cron ($0 incremental, no durable steps), Inngest (free tier 50K executions; Pro from $99, S), Vercel Workflow (usage-priced, S), Trigger.dev, Temporal. Decide in P2 by prototyping the provisioning workflow on the top two against criteria: durable steps and retries, idempotency support, local dev, cost at 1,000 tenants, lock-in.

## ADR-007
**Dev-time vs runtime.** See [03 §1](../docs/03-skill-library-architecture.md#1-two-kinds-of-capability--never-conflated). Production never depends on a Claude Code session; production LLM calls go through the model gateway. Note: Anthropic Managed Agents is not currently eligible for ZDR/HIPAA (per the Anthropic SDK reference), which is another reason to keep production agent loops on the Messages API behind the model gateway, pending review.

## ADR-008
**Action gateway.** All side effects pass one policy-enforcing service ([05 §5](../docs/05-implementation-architecture.md#5-action-gateway-and-policy-enforcement)). Agents are clients of the gateway; tool permissions are not enforced by prompts.

## ADR-009 (Open)
**Voice runtime.** P1 compares GHL Voice AI against Retell (+ Telnyx or LC Phone), using the [06](../docs/06-provider-evaluation.md) method. Decision requires V-grade evidence.

## ADR-010
**Inbound-only voice in v1.** No outbound AI voice calls (FCC treats AI-generated voices as "artificial" under the TCPA, which raises consent requirements — counsel to confirm). Follow-up uses consented SMS/email. Revisit only with counsel sign-off.

## ADR-011
**GHL-first platform.**
- *Source:* Founder direction DIR-002.
- *Decision:* GoHighLevel is the primary runtime. That covers sub-accounts (tenant boundary), snapshots, Voice AI, Conversation AI, the Knowledge Base, LC Phone, CRM/pipelines, calendars, workflows, native reporting and, pending verification, SaaS mode. AIW custom code is limited to what GHL lacks:
  - intake and extraction
  - the compiler and offline payload validation
  - the provisioning executor
  - evaluation (S12)
  - monitoring and cost reporting
  - conversion logic GHL cannot meet
- *Effect on earlier decisions:*

  | ADR | Change |
  | --- | --- |
  | ADR-009 | Resolved: GHL Voice AI. Retell/Vapi spikes dropped |
  | ADR-002 | Portability no longer a design driver; keep only the profile/template separation, which is cheap |
  | ADR-003 | No separate AIW CRM database. A small AIW store holds only provisioning state, authorization records, eval results and cost data |
  | ADR-004 | GHL is the system of record for CRM data. AIW holds authorization and evaluation evidence |
  | ADR-006 | GHL workflows run customer automation. AIW needs only a simple job queue for provisioning |
  | ADR-008 | No runtime gateway. Safety moves to compiled configuration (fixed text, limited action sets), GHL controls (DND, bot limits, sleep rules) and pre-release checks plus S12 |

  ADR-007 and ADR-010 stand unchanged.
- *Accepted risks:*
  - Prompt-level guardrails are weaker than an external gateway, so S12 critical suites carry more weight.
  - Dependence on GHL pricing and API changes (RISK-011) increases.
  - No documented Voice AI failover (RISK-008).

## ADR-012
**Dormant workforce in SNAP-001.**
- *Context:* the API can apply a snapshot only at sub-account creation. Loading into an existing account is UI-only, with per-conflict Override/Skip, no undo and no version revert (evidence/ghl/snapshots).
- *Decision:* SNAP-001 carries all workforce workflows and structure, gated on the custom value `aiw_plan`. Expansion = API: set the gate, create Conversation AI bots and booking, evaluate, enable.
- *Roles of the other snapshots:* SNAP-002 is only an additive update channel. SNAP-003 starts as API-applied profile/KB packs.
- *Consequences:* trial tenants contain dormant assets the owner can see, so naming and descriptions must make this clear. Every gated workflow must start with the gate (enforced by the manifest validator).

## ADR-013
**Offline payload validation.**
- Every request body the compiler emits is validated against GHL's own OpenAPI schemas, vendored from `GoHighLevel/highlevel-api-docs` (CC0) at a pinned commit, before anything is sent.
- Unknown fields and undocumented operations are rejected.
- This proves conformance to the published contract, not runtime acceptance; AUTH-002 sandbox tests cover that.

## ADR-014
**Billing via GHL Payments.**
- *Evidence:* native SaaS mode fails four requirements, needs the Founder plan, and cannot be tested without live transactions (evidence/ghl/billing; docs/13 §6). GHL Payments supports a recurring product with a setup fee and Stripe test mode in a sub-account (V).
- *Decision:* the trial is a closed entitlement gate with no billing object. Conversion runs as follows:
  1. The customer elects to upgrade and pays through GHL Payments.
  2. The Payment Received trigger sends a webhook to AIW.
  3. AIW re-reads the transaction through the API.
  4. AIW writes an authorization record.
  5. The expansion compiler runs.
- *Custom work:* the webhook receiver and the trial-expiry job.

## ADR-015
**EverStaff Ops Monitor.**
- A scheduled job (every 15 minutes per tenant) plus a small event store, never in the call path.
- It handles: call-log polling, anomaly rules, drift detection, suspension commands, spend counters, alerting and incident records.
- It is the only external control component. Everything else is GHL-native.

## ADR-016
**Entitlement gate.**
- Two exact, case-sensitive custom values: `aiw_plan=workforce` and `aiw_entitlement` matching `EVS-AUTH-…`.
- Checked at the start of every gated workflow **and** before every send step, so revocation stops contacts that are already mid-sequence.
- The executable specification is `gateOpen()` in compile-expansion.mjs. Live test T-ENT-04 checks that GHL's condition operators match it.

## ADR-017
**Commercial event processing.**
- A GHL Payment Received workflow sends an unsigned webhook hint to AIW.
- AIW claims the transaction ID atomically. A **rejected hint releases the claim**, so a spoof cannot burn a real payment.
- AIW then re-reads the transaction via `GET /payments/transactions/{id}` and checks:
  - location, mode (test or live) and status
  - currency, refunds and exact amount
  - payer contact → tenant link
  - that the explicit election came before the payment
- Only then does it write a deterministic `EVS-AUTH-…` record.
- It fails closed while the amount unit is unverified (T-PAY-L1).
- Verified failure, refund or cancellation revokes immediately.
