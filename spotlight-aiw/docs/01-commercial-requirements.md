# 01 — Commercial Engineering Requirements Specification

**Status:** Proposed. All numeric targets are **Target (unvalidated)**. Requirements marked **[HARD]** are treated as non-negotiable engineering constraints until the Founder says otherwise; the rest are design targets.
**Authority:** AUTH-001 §2. Economics model: [07](07-unit-economics.md). Decisions: [commercial register](../registers/commercial-decisions.md).

## 1. How to read this spec

Each requirement has an ID (`CR-<area>-NN`), a statement, a verification method and the evidence that will prove it. "Verified by design" means a test or control enforces it; "Verified by measurement" means production-like telemetry over a defined sample.

## 2. Offer and packaging

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-OFF-01 | The trial delivers a **working AI Front Desk** on the customer's real business details (not a demo persona) within the activation SLA (CR-OPS-01) | Synthetic trial E2E test; pilot measurement |
| CR-OFF-02 | Trial length is 30 calendar days from **activation** (first successful live answer), not from sign-up. *Proposed — FD-004* | Entitlement unit tests |
| CR-OFF-03 | The trial has **hard usage caps** (voice minutes, SMS segments, LLM spend) enforced by the platform, with graceful degradation to a voicemail/message-taking mode, never silent failure | Cap-enforcement tests; chaos test at cap |
| CR-OFF-04 | Full implementation = all five agents configured, evaluated and activated for the tenant | Workforce acceptance suite (S12) |
| CR-OFF-05 | Monthly fee includes a defined **usage allowance**; overage handling (block, degrade, or bill) is explicit and disclosed before purchase. *Open — FD-006* | Pricing page + entitlement tests |
| CR-OFF-06 | Trial configuration is **carried forward** into the paid workforce (no re-discovery) | Provisioning idempotency test: trial WCS → full WCS diff only adds |

## 3. Self-service acquisition and eligibility

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-ACQ-01 | Eligible customers can sign up, configure, activate and convert **without a human sales interaction** | Funnel E2E (synthetic) |
| CR-ACQ-02 | An **eligibility screen** runs before trial provisioning; ineligible or high-risk applicants route to a human or are declined. Initial exclusions (Proposed, FD-003): HIPAA-covered entities handling PHI, emergency/medical triage, legal/financial advice lines, debt collection, regulated cannabis/firearms/adult, businesses requiring outbound AI calling, non-US numbers | Rules unit tests; audit of decisions |
| CR-ACQ-03 | Identity and business verification sufficient to (a) prevent abuse of free telephony, (b) satisfy A2P brand registration data needs | Fraud-control tests; A2P data completeness check |
| CR-ACQ-04 | Trial abuse controls: one active trial per business identity / phone / payment fingerprint; rate limits on sign-up; caps per CR-OFF-03 | Abuse simulation |
| CR-ACQ-05 | The human-review step for a trial (if any) is a **single queue item** of ≤ 15 minutes with everything pre-assembled | Timed pilot (CR-LAB-01) |

## 4. Billing and authorization requirements

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-BIL-01 **[HARD]** | **No paid charge, subscription start or paid conversion occurs without an explicit, recorded customer authorization** (who, when, what amount, which terms version, from where). Trial expiry ends or pauses service; it never charges. | Design: no code path creates a paid subscription without an authorization record; test asserts trial expiry → no Stripe charge |
| CR-BIL-02 **[HARD]** | Payment state changes only via signature-verified, idempotent webhooks (adopts portal rule, portal CLAUDE.md §3) | Webhook replay/idempotency tests |
| CR-BIL-03 | Money is integer cents; prices come from a versioned catalog, never hard-coded in agents | Unit tests; lint rule |
| CR-BIL-04 | Customer can authorize and **schedule** implementation during the trial; the $495 is charged at authorization; the $499/month start point is a Founder decision (FD-007, recommended: at go-live acceptance) | Checkout E2E in Stripe test mode |
| CR-BIL-05 | Agreement/terms acceptance reuses the portal's agreement model if integration is approved (FD-010); legal text is never drafted by agents | Integration test; portal OI-69 conformance |
| CR-BIL-06 | Refund/failed-implementation policy defined before launch (FD-008) | Policy doc + support runbook |
| CR-BIL-07 | Cancellation is self-service and stops charges at period end; service teardown follows the retention policy | E2E test; teardown test |

## 5. Unit-economics constraints

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-ECO-01 | All-in **trial acquisition cost ≤ $50** per activated trial (provider usage + numbers + registration fees + compute + human minutes at loaded rate + payment fees, excluding paid media) | Cost ledger per tenant |
| CR-ECO-02 | **Full implementation cost ≤ $200** per tenant | Cost ledger |
| CR-ECO-03 | **Monthly direct fulfillment cost ≤ $99.80** per tenant at the defined usage allowance | Cost ledger, p50 and p90 tenants |
| CR-ECO-04 | **Contribution margin ≥ 80%** on recurring revenue, measured per tenant and in aggregate; p90-cost tenants reported separately | Monthly margin report (S15/S14) |
| CR-ECO-05 | Every billable provider call is attributed to a tenant and a cost category (**per-tenant cost ledger**) | Ledger completeness check ≥ 99% of provider invoice |
| CR-ECO-06 | Cost **circuit breakers** per tenant: soft alert at 70%, hard stop/degrade at 100% of the period budget | Breaker tests |

## 6. Labor constraints

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-LAB-01 | Human labor per trial ≤ 15 minutes (review + exceptions), measured from work-queue timestamps | Pilot measurement, n ≥ 20 |
| CR-LAB-02 | Human labor per full workforce ≤ 60 minutes | Pilot measurement, n ≥ 10 |
| CR-LAB-03 | Every human step is an explicit queue item with a checklist; no undocumented manual work | Queue audit |

## 7. Conversion and lifecycle

| ID | Requirement | Verification |
| --- | --- | --- |
| CR-CNV-01 | Trial-to-paid ≥ 30% (Target) — instrumented from day one | Funnel analytics |
| CR-CNV-02 | ≥ 80% of paid conversions self-service (Target) | Funnel analytics |
| CR-CNV-03 | In-trial **value evidence** shown to the customer (calls answered, after-hours captures, leads captured) — computed from logged events only, labeled as estimates where modeled | S15 report tests |
| CR-CNV-04 | Conversion prompts are honest: no false scarcity, no pre-checked consent, no dark patterns | Content review checklist |

## 8. Operational service levels (Proposed)

| ID | Requirement |
| --- | --- |
| CR-OPS-01 | Trial activation within 1 business day of sign-up for eligible customers (target 1 hour automated path) |
| CR-OPS-02 | Answer-rate target for calls routed to AIW ≥ 99% during service hours; on platform failure, calls **fail over to the customer's fallback number or voicemail**, never dead air |
| CR-OPS-03 | Escalations to the business owner delivered within 2 minutes of trigger |
| CR-OPS-04 | Incident detection ≤ 5 minutes for voice path outages (S17) |

## 9. Explicit non-requirements (v1)

- No **outbound AI voice calls** (TCPA/FCC exposure; RISK-004).
- No promotional SMS without verified express written consent captured by an approved method.
- No PHI handling.
- No porting of customer numbers during trial.
