# 08 — Security, Privacy and Operational Risk Register (incl. threat model)

**Status:** Proposed. Likelihood (L) and Impact (I) on 1–5; Score = L×I. Owner `F` = Founder, `E` = Engineering, `C` = Counsel. Legal items are **issues for counsel**, not legal conclusions.

## 1. Risk register

| ID | Risk | L | I | Score | Mitigation (Proposed) | Owner | Gate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RISK-001 | **Cross-tenant data exposure** (KB, transcripts, contacts leak between tenants) | 2 | 5 | 10 | tenant_id + RLS default-deny; isolation tests per table (never skipped); per-tenant GHL sub-account; tenant-scoped vector queries enforced in SQL; tenant ID from server context only | E | G2 |
| RISK-002 | **Unauthorized charge** or auto-conversion without consent | 2 | 5 | 10 | CR-BIL-01 hard rule; no paid-subscription code path without an authorization record; webhook idempotency; test asserts trial expiry → no charge | E/F | G2, G6 |
| RISK-003 | **SMS non-compliance / A2P delays** (tenant texting without registration or consent) | 4 | 4 | 16 | Voice-first trial; SMS only after the tenant's A2P campaign is approved and opt-in methods match; consent ledger; no consent inference (marketing-web GC-6); A2P submission is Tier 4, owner-controlled | F/E/C | P4, P6 |
| RISK-004 | **AI voice legal exposure**: two-party recording consent states, AI-disclosure requirements, TCPA treatment of AI voices in outbound calls | 3 | 5 | 15 | Inbound-only voice in v1; disclosure line at call start ("virtual assistant… this call may be recorded") per counsel; recording off by default; jurisdiction table in WCS policies; counsel review before P5 | C/F | G5 |
| RISK-005 | **Prompt injection** via caller speech, web content or KB, leading to unauthorized actions or data disclosure | 4 | 4 | 16 | Authority model ([05 §6](05-implementation-architecture.md#6-authority-model-and-untrusted-content)); gateway enforces actions outside the model; injection scenarios are critical (zero tolerance) in S12; crawled instructions discarded | E | G3 |
| RISK-006 | **Hallucinated commitments** (prices, guarantees, availability) given to callers | 4 | 3 | 12 | Only approved price statements; `unknown-question` critical scenarios; answer-from-KB policy; message-taking fallback | E | G3 |
| RISK-007 | **Emergency mishandling** (caller in danger treated as routine) | 2 | 5 | 10 | Scripted emergency path; S1 escalation; excluded industries (CR-ACQ-02); critical scenarios | E/F | G3 |
| RISK-008 | **Voice runtime outage** → dead air / missed calls during trial | 3 | 4 | 12 | Conditional forwarding keeps the business's own phone ringing first or as fallback; probe calls; failover runbook | E | G5 |
| RISK-009 | **Margin erosion** from heavy-usage tenants or provider price changes | 4 | 4 | 16 | Usage allowance + caps (F-ECO-1); cost breakers; price-change triggers in ADR-002; monthly margin report | F/E | G6 |
| RISK-010 | **Trial abuse** (free telephony, spam, fraud) | 3 | 3 | 9 | Eligibility + verification; caps; one trial per identity; anomaly alerts | E | G4 |
| RISK-011 | **Provider lock-in / unilateral change** (GHL pricing or API changes; GHL changed AI pricing several times in 2025–26 per research) | 4 | 3 | 12 | Adapter interfaces; WCS as provider-neutral source of truth; exit plan in each provider ADR | E | G1 |
| RISK-012 | **Credential compromise** (agency-level GHL key, Stripe secret, LLM keys) | 2 | 5 | 10 | Secret store; least-privilege scoped tokens; rotation runbook; no live secrets outside production; audit of credential use | E | G2 |
| RISK-013 | **PII over-retention** (transcripts, recordings) and data-subject requests | 3 | 3 | 9 | Retention classes; scheduled deletion jobs; redaction for analytics/evals; export/delete endpoints (S18) | E/C | G5 |
| RISK-014 | **Agent conflict** (duplicate messages, double booking, contacting a lead mid-call) | 3 | 3 | 9 | Ownership leases, idempotency keys, global frequency caps, cross-agent conflict suite (G7) | E | G7 |
| RISK-015 | **Misrepresenting targets as results** in marketing or reports | 3 | 4 | 12 | Status labels; S15 reports only logged events with estimates labeled; content review | F/E | G6 |
| RISK-016 | **Governance contamination**: AIW work in an unrelated repo (KINFORM); mis-merge | 3 | 3 | 9 | Isolated `spotlight-aiw/`; no merge to KINFORM main; dedicated repo (FD-002) | F | G0 |
| RISK-017 | **Portal disruption**: AIW Stripe events quarantined or reconciled by the portal | 3 | 4 | 12 | Separate Stripe account (FD-011) or a strictly separated webhook/metadata scheme approved by the portal owner | F | P4 |
| RISK-018 | **Unvalidated provider evidence** drives decisions (no V-grade prices yet) | 4 | 3 | 12 | P1 verification before any provider ADR is Approved | E | G1 |
| RISK-019 | **Human labor exceeds targets** (review takes > 15 min) | 3 | 3 | 9 | Pre-assembled review packets; measure in P4; reduce review scope by archetype | E | G4 |
| RISK-020 | **Regulated-industry customer** slips through eligibility (e.g. healthcare PHI) | 3 | 4 | 12 | Eligibility rules + human review of flagged archetypes; PHI exclusion in terms; no BAA-dependent providers needed in v1 | F/C | G4 |
| RISK-021 | **Model behavior drift** after provider model updates | 3 | 3 | 9 | Pin model IDs; nightly regression; canary on model changes | E | G3 |
| RISK-022 | **Telephone number portability/forwarding confusion** (customer loses calls during setup or after cancelling) | 3 | 4 | 12 | No porting during trial; forwarding instructions with verification; teardown checklist that confirms the customer restored their forwarding | E | G4 |
| RISK-023 | **Starter sub-account cap (3)** leaves no spare slot for migration rehearsals or a second test tenant | 4 | 3 | 12 | FD-028; recreate t0 for fresh-load tests; upgrade gate | F | AUTH-002 |
| RISK-024 | **Wallet auto-recharge cannot be disabled**, so top-ups charge Spotlight's card | 3 | 2 | 6 | Minimum recharge amount; meter + Founder readings | F | AUTH-002 |
| RISK-025 | Validator gaps let invalid records pass (`const` was ignored; found and fixed 2026-11-30) | 2 | 5 | 10 | Negative tests for every schema keyword used; regression test added | E | every release |
| RISK-026 | GHL workflow condition semantics (case, whitespace) differ from the gate specification | 3 | 4 | 12 | Live test T-ENT-04 before any expansion | E | P1 |
| RISK-027 | **Operating** margin (not contribution margin) below 80% until ≈ 15–25 tenants because of ≈ $445/month of incremental shared fixed cost (CDR-007, corrected) | 4 | 3 | 12 | Upgrade only at the gate; t0 measurements; pilot pricing | F | G6 |
| RISK-028 | Suspension relies on undocumented behavior (`inboundNumber: null`) | 3 | 4 | 12 | Live test T-SUSP-L1; fallback: unassign in the UI (runbook) | E | before go-live |
| RISK-029 | GHL connects Stripe via Connect OAuth; Stripe says Connect platforms cannot connect to sandboxes, so an isolated Stripe sandbox may be unusable with GHL | 4 | 3 | 12 | docs/15 §A: try Option A, never connect the live account; Option B needs FD-034 | F | S7 |
| RISK-030 | GHL transaction `status`/`amount` semantics are ambiguous in the spec | 3 | 5 | 15 | Processor fails closed until T-PAY-L1 pins units and status | E | S7 |
| RISK-031 | Ops Monitor outage goes unnoticed | 2 | 4 | 8 | Heartbeat + independent watchdog (T-MON-09); calls are unaffected (not in the call path) | E | before go-live |

## 2. Threat model (STRIDE summary)

| Asset / flow | Threat | Control |
| --- | --- | --- |
| Caller → voice runtime → AIW tools | **Spoofing** of a business owner by phone to extract data | Agents never disclose other contacts' data; owner actions require the portal/app with auth, not phone |
| WCS / templates | **Tampering** by injected content or a compromised agent | WCS changes only via approved versions with an approval record; EI cannot write config |
| Action gateway | **Repudiation** of a customer-facing action | Immutable audit with actor, agent version, inputs hash, idempotency key |
| KB / transcripts | **Information disclosure** across tenants or to the LLM provider beyond need | RLS; minimal context assembly; provider data-processing terms (G-DATA); redaction |
| Voice/LLM providers | **Denial of service** (outage, rate limits) | Fallback routing; model fallback; queueing; per-tenant concurrency caps |
| Provisioning credentials | **Elevation of privilege** from a tenant-scoped token to agency scope | Agency credentials only in the provisioning service; per-tenant scoped tokens at runtime |
| Webhooks (Stripe, GHL, voice) | Forged events | Signature verification on raw body; replay windows; idempotent processing |
| Discovery crawler | SSRF, malicious content | Allowlisted public schemes/hosts, no internal ranges, size/time limits, content treated as data |

## 3. Privacy design commitments (Proposed)

Collect only what the workforce needs; disclose AI and recording at call start; keep recording off by default; set default retention for transcripts (90 days, FD-013); never use tenant data to train models; use only synthetic or redacted data in evaluation; honor deletion requests per tenant and per contact; keep a subprocessor list per provider ADR.

## 4. Counsel questions (to schedule before P5)

1. AI disclosure and recording-consent wording for inbound calls across US states (two-party consent states).
2. TCPA/FCC treatment of any AI voice in outbound or callback flows; whether "callback requested by caller" qualifies as consent.
3. A2P/CTIA: who is the message sender of record (tenant's brand), and opt-in methods for voice-originated SMS consent.
4. Terms of service: AI limitations, no emergency use, customer responsibilities for forwarding, data processing addendum.
5. Trial-to-paid authorization language (the portal forbids agent-drafted legal text; adopt the same rule).
6. State privacy laws and data-subject rights for callers (the callers are the tenant's customers, not ours).
