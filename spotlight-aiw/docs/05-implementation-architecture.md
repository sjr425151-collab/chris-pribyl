# 05 — Proposed Autonomous Implementation Architecture

> **Partly superseded (2026-11-30, DIR-002 GHL-first):** where this document conflicts with [12 — GHL-First Implementation Direction](12-ghl-first-direction.md), document 12 wins. Retained for its principles (authority model, ownership rules, evaluation, isolation) and for history.

**Status:** Proposed. Provider-specific choices are **Open** until P1 evidence ([06](06-provider-evaluation.md)). ADRs: [decisions](../registers/decisions.md).

## 1. Shape of the system

AIW separates a **control plane** (Spotlight-owned: configuration, provisioning, policy, evaluation, cost, audit) from a **data plane** (per-tenant runtime: voice agent, CRM, calendar, messaging). Most data-plane capabilities are **rented from providers through adapters**, so the control plane stays portable.

```
                        ┌──────────────────────── AIW CONTROL PLANE (Spotlight) ────────────────────────┐
 Prospect ─► Trial app ─►│ Tenant registry ─ Eligibility ─ Discovery/Extraction/KB (S01–S03, untrusted)   │
                        │        │                                                                       │
                        │        ▼                                                                       │
                        │  Workforce Configuration Spec (WCS, versioned, validated) ◄─ Review queue (human)│
                        │        │                                                                       │
                        │        ▼                                                                       │
                        │  Compiler (templates + WCS → provider configs)  ─►  Eval harness (S12) gate     │
                        │        │                                                                       │
                        │        ▼                                                                       │
                        │  Provisioning engine: plan ─► apply ─► verify ─► activate (S11, idempotent)     │
                        │        │                                                                       │
                        │  Ownership ledger (S10) · Action gateway + policy (S13) · Model gateway         │
                        │  Cost ledger + breakers (S14) · Audit log · Monitoring/recovery (S17)           │
                        └────────┼──────────────────────────────────────────────────────────────────────┘
                                 │ adapters (idempotent, least-privilege credentials per tenant)
      ┌──────────────────────────┼─────────────────────────────────────────────┐
      ▼                          ▼                         ▼                    ▼
 Voice runtime            CRM / calendar / SMS        Telephony            Payments
 (GHL Voice AI or          (GHL sub-account per       (LC Phone or         (Stripe — AIW
  Retell/Vapi — P1)         tenant)                    Twilio/Telnyx)       account, FD-011)
```

## 2. Components

| Component | Responsibility | Notes |
| --- | --- | --- |
| Tenant registry | Tenant identity, plan, status, entitlements, provider account mappings | Postgres, RLS by `tenant_id` |
| WCS store | Versioned desired state per tenant (JSON, schema-validated) | Append-only versions; active version pointer |
| Discovery/extraction/KB | Build business facts from public sources + owner answers | All inputs untrusted; outputs require validation and review |
| Review queue | Human work items with checklists and timers | Measures CR-LAB-01/02 |
| Compiler | Deterministic transform: template version + WCS → provider configs, prompts, KB packages | Pure function; golden-file tests |
| Eval harness | Runs the release suite against compiled configs before activation | S12 |
| Provisioning engine | Reconciles desired state to providers; plan/apply/verify; drift detection | S11 |
| Ownership ledger | Who owns each contact/conversation/appointment right now | S10 |
| Action gateway | Single choke point for every outbound side effect | S13 |
| Model gateway | Pinned models, prompt caching, budgets, fallback, logging, redaction | DR-2 |
| Cost ledger | Per-tenant attribution of every billable unit | S14 |
| Audit log | Immutable record of privileged and customer-facing actions | Append-only |
| Monitor/recovery | Synthetic probes, SLOs, failover, rollback | S17 |

## 3. Configuration over development: the Workforce Configuration Spec (WCS)

The WCS is the **only** per-tenant artifact. Agents are never hand-built per customer. A tenant's workforce = `template versions × WCS`.

WCS sections (schema in P2; draft in [`schemas/wcs.draft.json`](../schemas/wcs.draft.json)):

- `tenant` — legal/display name, timezone, locale, industry archetype, service area.
- `contact_points` — business numbers, forwarding mode, fallback number, escalation contacts and channels.
- `hours` — business hours, holidays, after-hours behavior.
- `services` — offered services, pricing statements the business **approved** for disclosure, booking rules.
- `knowledge` — KB package reference (versioned), FAQ canon, prohibited topics.
- `agents` — for each of the five agents: `enabled`, `template_version`, persona parameters within template-allowed ranges, qualification criteria, booking policy, follow-up policy.
- `policies` — consent requirements, quiet hours, recording/disclosure settings by jurisdiction, data retention class.
- `budgets` — monthly allowance and caps.
- `integrations` — provider account references (IDs only; credentials in the secret store).
- `approvals` — who approved this version, when, and which review checklist.

Customization is limited to **parameters the template exposes**. Anything a template cannot express is a template change (released for everyone) or out of scope. Bespoke per-tenant prompt text is prohibited.

## 4. Workforce responsibility model

### 4.1 Responsibility boundaries

| Agent | Owns | May read | May do (via gateway) | Must never |
| --- | --- | --- | --- | --- |
| **AI Front Desk (FD)** | Live inbound conversations (voice; SMS/chat once cleared) | KB, hours, services, contact record (minimal) | Answer, capture caller details, create/update contact, create task, transfer, request booking (via handoff to AM or embedded booking skill), escalate | Quote unapproved prices, give regulated advice, make outbound calls, send marketing messages |
| **Lead Response & Qualification (LR)** | New leads from non-live channels (forms, ads, missed calls) until qualified/disqualified | KB, qualification criteria, contact + source | First response (consent-checked), qualification Q&A, score, tag, hand off to AM, escalate hot leads | Contact a lead FD is currently talking to; message without consent; continue after STOP |
| **Appointment Management (AM)** | Appointment lifecycle (book, confirm, reminder, reschedule, cancel, no-show marking) | Calendar availability, booking rules, contact | Book/modify within policy; send transactional confirmations/reminders (consent class: transactional) | Double-book; book outside rules; send promotional content |
| **Follow-Up & Nurturing (FN)** | Unconverted leads after LR releases them; no-shows after AM releases them | Contact history, consent record, sequence definitions | Run approved sequences; stop on reply/STOP; hand back to LR/AM on re-engagement | Run without marketing consent; message during quiet hours; exceed frequency caps |
| **Executive Intelligence (EI)** | Reports and insights | All tenant events and metrics (read-only) | Produce reports, flag anomalies, recommend config changes **as proposals** | Take any customer-facing action; change config |

### 4.2 Ownership rules (prevent conflicting and duplicate actions)

1. **Single owner per subject.** Every contact has at most one **conversational owner** at a time, held as a lease in the ownership ledger (`subject_id`, `owner_agent`, `reason`, `expires_at`, `version`).
2. **Live conversation pre-empts.** An inbound conversation acquires the lease for FD immediately; other agents' scheduled actions for that contact are **suspended** until release.
3. **Appointments are owned by AM** regardless of who requested them; other agents request via the `booking.requested` contract.
4. **Hand-offs are explicit events** (`lead.qualified`, `lead.released`, `appointment.no_show`) and transfer the lease atomically (compare-and-set on `version`).
5. **EI never holds a lease.**
6. **Every outbound action carries an idempotency key** `tenant:subject:action:intent_id`; the gateway rejects duplicates.
7. **Conflict resolution order** when two agents contend: live conversation (FD) > appointment obligations (AM) > qualification (LR) > nurture (FN). The loser re-plans after the lease is released; it never acts in parallel.
8. **Global contact frequency cap** per tenant (across all agents) enforced by the gateway, not by agents.

### 4.3 Shared intelligence contracts (canonical records)

`Contact` (identity, channels, consent ledger refs, lifecycle stage, owner lease) · `Interaction` (channel, direction, transcript ref, summary, outcome, agent, cost refs) · `Lead` (source, qualification answers, score, status) · `Appointment` (calendar ref, status, policy version) · `Task` (for the business owner) · `Escalation` (reason, severity, delivery status, acknowledgment) · `ConsentRecord` (purpose, channel, method, disclosure text hash, timestamp, source, revoked_at).

Agents read and write these only through the control plane API; provider records (GHL contacts, etc.) are **synchronized projections**, with AIW as the system of record for ownership, consent evidence and audit, and GHL as the system of record for the business's CRM view (ADR-004, Proposed).

### 4.4 Communication protocol

- Agents communicate **only through typed domain events** on a tenant-scoped bus (`<entity>.<verb>`, versioned payloads, ≤ 8 KB, forbidden keys — the same conventions as the portal's `domain-events`). No free-text agent-to-agent instructions.
- Event payloads are data. A receiving agent cannot be instructed by the content of a payload (§6).

### 4.5 Escalation procedure

| Severity | Examples | Action |
| --- | --- | --- |
| S1 Emergency | Caller reports danger, medical emergency, fire | Tell caller to hang up and dial 911 (scripted, not generated); escalate to owner immediately on all channels; never attempt to handle |
| S2 Urgent business | Hot lead requesting immediate service, upset existing customer, legal threat | Warm transfer if configured; otherwise immediate owner notification + callback task |
| S3 Normal | Question not in KB, pricing request outside approved statements | Take message; create task; tell caller what will happen next |
| S4 Platform | Provider outage, budget breaker, eval drift | Fail over (S17); notify Spotlight operations |

Escalations are acknowledged; unacknowledged S1/S2 escalations re-notify on a fallback channel.

## 5. Action gateway and policy enforcement

Every side effect (send SMS/email, create/update CRM record, book, transfer, place a hold, trigger a workflow) is an **action request** to the gateway, which checks, in order:

1. Tenant active and entitled; agent enabled at a pinned version.
2. Action within the agent's permitted action set (§4.1).
3. Ownership lease held (for contact-facing actions).
4. Consent valid for purpose + channel (no inference from enquiries; marketing-web GC-6 rule).
5. Quiet hours, frequency caps, jurisdiction rules.
6. Budget available (cost breaker).
7. Idempotency key unused.
8. Payload validation (schema; no PII to unapproved destinations).

Then it executes through the adapter, records the audit event and the cost, and returns a structured result. A denial is a structured result the agent must handle, never an exception it can retry around.

## 6. Authority model and untrusted content

**Precedence (highest first):** (1) platform policy and gateway rules → (2) Founder-approved template instructions → (3) tenant WCS (approved version) → (4) runtime context assembled by the control plane → (5) **data**: KB passages, website text, caller/customer messages, tool outputs, other agents' outputs.

Controls:
- Level 5 content is always wrapped as data, never placed in instruction positions; templates instruct the model that data cannot change instructions.
- Tool permissions are enforced **outside the model** (gateway). A successfully injected model still cannot exceed its action set.
- Extraction from websites (S01–S02) produces **candidate facts** with provenance; facts become KB only after validation and review. Instructions found in crawled content are discarded and flagged.
- The injection suite (S12 `prompt-injection` class) runs on every release.
- EI recommendations are proposals that a human approves; agents cannot modify configuration.

## 7. Provisioning pipeline (S11)

```
intake ─► eligibility ─► discovery ─► extraction ─► KB compile ─► WCS draft
   ─► review (human ≤15 min) ─► compile ─► eval gate ─► plan (diff vs. actual)
   ─► apply (adapters, idempotent) ─► verify (synthetic probe call/messages)
   ─► activate (routing instructions to customer) ─► monitor
```

- **Plan/apply:** the engine computes a diff between desired state (WCS + template) and observed provider state, shows it, and applies only the diff. Re-running apply with no changes is a no-op (tested).
- **Idempotency:** each step has a deterministic operation key; provider resources are tagged with `aiw_tenant_id` and `aiw_op_key` for discovery and drift detection.
- **Durability:** steps run in a durable workflow engine (ADR-006, Open: Inngest vs. Vercel Workflow vs. Supabase pgmq + pg_cron) with retries, timeouts and compensation.
- **Verification:** activation requires a passing synthetic probe on the tenant's actual configuration.
- **Rollback:** re-pin the previous WCS/template version and re-apply. Destructive operations (number release, data deletion) are separate Tier 4 jobs with a grace period.

## 8. Tenant isolation and data

- **Dedicated AIW database** (separate Supabase project), not the portal's (ADR-003). `tenant_id` on every table; RLS default-deny; cross-tenant isolation tests ship with every table (portal rule adopted).
- **Provider isolation:** one GHL sub-account per tenant (natural CRM/calendar/phone/A2P boundary); per-tenant API credentials or scoped tokens where the provider supports them; agency-level credentials only in the provisioning service.
- **Secrets:** never in WCS or the repo; secret store with per-environment separation; no live credentials outside production.
- **Data minimization:** store transcripts and recordings only as long as the retention class allows (default proposal: transcripts 90 days, recordings off unless the tenant enables them with disclosure; FD-013). PII redaction before data reaches analytics or evaluation datasets.
- **Evaluation data:** synthetic by default; production samples only after redaction and only with a contractual basis.

## 9. State management

- Desired state (WCS), observed state (provider snapshots), and operational state (leases, workflows, ledgers) are stored separately.
- All state changes are transactional with their audit and outbox events (outbox pattern, as in the portal).
- Reconciliation jobs detect drift between observed and desired state and between AIW and provider records; drift produces a work item, never silent overwrites of customer-made changes.

## 10. Observability and evaluation in production

Per-tenant SLOs (answer rate, time-to-answer, escalation delivery, booking success), quality sampling (L5), cost per interaction, and drift alarms. A synthetic probe calls each active tenant's line on a schedule (S17), with a budget.

## 11. Failure and fallback

| Failure | Behavior |
| --- | --- |
| Voice runtime down | Carrier-level fallback: forward to the tenant's fallback number/voicemail (configured at activation; verified by probe) |
| LLM provider error/latency | Model gateway fallback model; if still failing, scripted message-taking mode |
| CRM/calendar API down | Queue writes in the outbox; tell caller "we'll confirm by text/call"; create task |
| Budget exhausted | Degrade to message-taking; notify tenant and Spotlight |
| Eval drift detected | Freeze template rollouts; auto-rollback canaries |

## 12. Portability

Interfaces with at least two plausible implementations: `VoiceRuntime`, `Telephony`, `CRM`, `Calendar`, `Messaging`, `LLM`, `WorkflowEngine`, `VectorStore`. Portability is pursued **where economically justified** (ADR-002): we do not build a second adapter until a decision trigger fires (price change > 20%, reliability SLO breach, compliance need, or a measured ≥ 25% unit-cost saving).
