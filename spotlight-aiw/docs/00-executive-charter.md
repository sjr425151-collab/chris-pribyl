# 00 — Executive Project Charter

> **Product name (DIR-003):** the customer-facing product is **EverStaff**, a Spotlight Marketing LLC product package, product ID **SLM-AIW-001**. The architecture is GHL-first (docs/12) on the current Starter plan (docs/13).

**Status:** Proposed (AUTH-001 deliverable 1). Becomes Approved only on Founder acceptance ([FD-001](../registers/founder-decisions.md)).
**Owner:** Founder, Spotlight Marketing LLC. **Prepared:** 2026-11-30.

## 1. Purpose

Build the **Spotlight AI Workforce Autonomous Implementation System (AIW)**: a proprietary, multi-tenant, configuration-driven platform that provisions, configures, validates, deploys, monitors, optimizes and maintains business-specific AI workforces for small and mid-sized businesses with minimal human labor.

AIW is a **production line and operations platform for AI workforces**, not a set of hand-built chatbots. Each customer's workforce is the output of a repeatable pipeline that turns a validated configuration into running agents, with evidence that they behave as specified.

## 2. Strategic objectives

| # | Objective | Measure (all **Targets (unvalidated)** until evidenced) |
| --- | --- | --- |
| SO-1 | Product-led acquisition: prospects experience a working AI Front Desk before buying | Trial activation without a sales call for eligible customers |
| SO-2 | Industrialized implementation | Human labor ≤ 15 min per trial, ≤ 60 min per full workforce |
| SO-3 | Durable unit economics | Trial cost ≤ $50; implementation cost ≤ $200; monthly direct cost ≤ $99.80; contribution margin ≥ 80% |
| SO-4 | Conversion | Trial → paid ≥ 30%; of paid conversions, ≥ 80% self-service |
| SO-5 | Trustworthy operation | No cross-tenant data exposure; no unauthorized charges; every customer-facing action attributable and auditable |

These targets come from the AUTH-001 commission. They are **engineering constraints to design against and validate**, not demonstrated performance. Nothing in this project may present them as achieved.

## 3. Offer under design (Proposed commercial baseline)

| Element | Proposed terms | Status |
| --- | --- | --- |
| AI Front Desk trial | 30 days free | Proposed — usage caps, eligibility and number model are open ([FD-004](../registers/founder-decisions.md), [FD-005](../registers/founder-decisions.md)) |
| Full five-agent workforce implementation | $495 one-time | Proposed |
| Workforce management and optimization | $499 / month | Proposed — included usage and overage policy open ([FD-006](../registers/founder-decisions.md)) |
| Upgrade path | Customer may authorize and schedule implementation at any time during the trial | Proposed |
| Sales | No mandatory human sales interaction for standard eligible customers | Proposed — "standard eligible" undefined ([FD-003](../registers/founder-decisions.md)) |
| Billing consent | **No automatic paid conversion without explicit customer authorization** | Treated as a hard requirement ([CR-BIL-01](01-commercial-requirements.md#4-billing-and-authorization-requirements)) |

## 4. The workforce

1. **AI Front Desk** — answers inbound calls (and, once A2P-cleared, inbound SMS/web chat), handles FAQs, captures caller details, routes and escalates.
2. **Lead Response & Qualification** — responds to new inbound leads from forms/ads/missed calls, qualifies against tenant criteria.
3. **Appointment Management** — books, confirms, reschedules and cancels against the tenant's calendar.
4. **Follow-Up & Lead Nurturing** — consent-gated follow-up sequences for unconverted leads and no-shows.
5. **Executive Intelligence** — read-only reporting: activity, outcomes, ROI estimates, anomalies, recommendations.

Responsibility boundaries and contracts: [05 §4](05-implementation-architecture.md#4-workforce-responsibility-model).

## 5. Scope

**In scope (whole programme):** the implementation system (control plane, configuration model, provisioning pipeline, evaluation harness, monitoring and recovery), the five agent templates, the internal skill library (AIW-S01–S18), self-service trial and conversion flow, client portal integration, governance.

**In scope for AUTH-001 (this foundation):** inspection, research, architecture proposals, governance, specifications, and internal development-time tooling inside `spotlight-aiw/` with synthetic data only.

**Out of scope for AUTH-001:** see [CLAUDE.md §2 rule 4](../CLAUDE.md#2-mandatory-rules). Production, live telephony, purchases, live payments, customer data, changes to existing Spotlight infrastructure, external communications.

## 6. Principles (binding on all design work)

Configuration over custom development · reusable agent templates · centralized orchestration · strict tenant isolation · least privilege · idempotent provisioning · auditable execution · explicit authorization boundaries · human escalation and fallback · provider portability where economically justified · automated regression detection · reliable state management · bounded resource consumption · measurable cost efficiency · privacy-conscious collection and retention · safe recovery and rollback · **untrusted content never overrides system authority**.

## 7. Governance summary

- **Founder:** sole approver of authorizations, commercial terms, spending, production access, merges.
- **Executive Project Direction:** directives are authoritative only when the Founder transmits and authorizes them (same convention as the marketing-web project).
- **Engineering agents:** work only within Active authorizations; propose, never approve.
- Registers: [authorizations](../registers/authorizations.md), [architecture decisions](../registers/decisions.md), [commercial decisions](../registers/commercial-decisions.md), [founder decisions](../registers/founder-decisions.md), [open items](../registers/open-items.md), [risks](08-risk-register.md).

## 8. Critical findings that shape the charter

These were established during AUTH-001 inspection. Evidence is in [10](10-portal-and-infrastructure-integration.md) and [08](08-risk-register.md).

1. **No dedicated repository exists.** The only writable repo for this work hosts an unrelated product. Interim isolation is in place; a dedicated repo is recommended before any code beyond tooling ([FD-002](../registers/founder-decisions.md)).
2. **The client portal is mature and governed** (tiered authorizations, RLS isolation tests, idempotent Stripe webhooks, immutable audit). AIW should integrate with it through contracts, **not** share its database or duplicate its billing ([10](10-portal-and-infrastructure-integration.md)).
3. **SMS compliance gates the trial.** Every tenant texting its own customers needs its own A2P 10DLC (or toll-free) registration, which costs money and takes days to weeks. A 30-day trial cannot assume SMS on day one ([RISK-003](08-risk-register.md)).
4. **AI voice carries legal exposure**: call-recording consent laws, AI disclosure rules and TCPA treatment of AI voices in outbound calls. v1 is designed **inbound-only for voice**; counsel review is a gate ([RISK-004](08-risk-register.md)).
5. **Margin depends on usage caps.** $99.80/month of direct cost buys a bounded number of voice minutes. Unlimited usage at $499 is not compatible with an 80% margin ([07](07-unit-economics.md)).

## 9. Success definition for the foundation (AUTH-001 exit)

All 13 deliverables submitted; registers populated; skill library specified with a validating schema and passing deterministic checks; founder decision register complete with recommendations; no prohibited action taken; Founder acceptance recorded.
