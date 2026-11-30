# 11 — Prioritized Execution Roadmap

> **Partly superseded (2026-11-30, DIR-002 GHL-first):** where this document conflicts with [12 — GHL-First Implementation Direction](12-ghl-first-direction.md), document 12 wins. Retained for its principles (authority model, ownership rules, evaluation, isolation) and for history.

**Status:** Proposed. Durations are planning estimates (E) for AI-agent-led engineering with Founder review, not commitments. Every step needs its authorization ([02 §5](02-lifecycle-and-phase-gates.md#5-phase-specific-authorization-needs-summary)).

## Now (G0 exit) — Founder actions, no engineering spend

1. Answer the **P-A** decisions: FD-001, FD-002, FD-015, FD-018, FD-020, FD-021, FD-022.
2. Activate AUTH-002 (P1 spikes, $150 cap) and AUTH-003 (dedicated repo).
3. Allow network access to provider domains for verification (OPEN-003).

## Priority order and rationale

| # | Work package | Phase | Depends on | Why this order | Est. |
| --- | --- | --- | --- | --- | --- |
| 1 | WP-P0-M Repository migration + CI | AUTH-003 | FD-002 | Governance contamination risk (RISK-016); CI for validators | 0.5 day |
| 2 | WP-P1-01 Price/terms verification (V1) | P1 | AUTH-002 | Every economic and provider decision rests on it (RISK-018) | 1 day |
| 3 | WP-P1-02 GHL capability spike (test sub-account: Voice AI API, booking, contacts, A2P data needs) | P1 | FD-009 | Incumbent; determines integration cost and the labor target | 2–3 days |
| 4 | WP-P1-03 Retell spike (+ Telnyx/LC Phone) | P1 | AUTH-002 | The credible lower-cost, higher-control alternative | 2 days |
| 5 | WP-P1-04 Benchmark + ADR-009 | P1 | 3, 4, S12 pilot | A measured decision, not an assumed one | 1 day |
| 6 | WP-P2-01 Contracts: WCS v1, events, transcript, canonical records | P2 | 1 | Everything else codes against these | 2 days |
| 7 | WP-P2-02 Tenant model, RLS, isolation tests, audit, outbox | P2 | 6, AUTH-004 | Isolation first (RISK-001) | 3 days |
| 8 | WP-P2-03 Provisioning engine (plan/apply/verify) with stub adapters | P2 | 6 | Core of "autonomous implementation" | 4 days |
| 9 | WP-P2-04 Action gateway + ownership ledger + cost ledger/breakers | P2 | 7 | Safety and economics enforced outside the model | 4 days |
| 10 | WP-P3-01 S12 harness to full (simulated callers, rubric grader calibration, baselines) | P3 | S12 pilot | Evaluation standards before agents | 4 days |
| 11 | WP-P3-02 AI Front Desk template v1 + critical scenario suite | P3 | 5, 10 | First agent, released through the harness | 4 days |
| 12 | WP-P4-01 Discovery/extraction/KB pipeline (S01–S03) with injection fencing | P4 | 6 | Minimizes human labor per trial | 4 days |
| 13 | WP-P4-02 Trial app: sign-up, eligibility, review queue, activation, caps, teardown | P4 | 8, 9, FD-003/4/5/10/12 | The product-led entry point | 5 days |
| 14 | WP-P4-03 20 synthetic trials end-to-end; labor measurement (V4) | P4 | 12, 13 | G4 evidence | 2 days |
| 15 | WP-P5-01 Pilot readiness: counsel sign-off, runbooks, monitoring (S17), production projects | P5 | FD-016, FD-017 | First real callers only after safety is evidenced | 3 days + counsel |
| 16 | WP-P5-02 30-day pilot | P5 | 15 | G5 evidence (V5) | 30 days |
| 17 | WP-P6-01 Conversion: explicit-authorization checkout, separate Stripe account, entitlements, S16 | P6 | FD-006/7/8/11 | Revenue path; CR-BIL-01 | 4 days |
| 18 | WP-P7-01…04 Lead Response → Appointment Mgmt → Follow-Up → Executive Intelligence | P7 | 11, 16 | Reuses the proven pipeline; ordered by dependency and risk (EI is read-only, but its value relies on data from the others) | 3–5 days each + pilot |

## Critical path

FD-015/FD-002 → V1 verification → GHL & Retell spikes → ADR-009 → contracts → isolation + provisioning + gateway → S12 + Front Desk → trial pipeline → counsel + pilot → conversion → agents 2–5.

## Milestone gates

| Milestone | Gate | Indicative timing after G0 (E) |
| --- | --- | --- |
| Provider decision made on measured evidence | G1 | ~1–2 weeks |
| Control plane core passes isolation/idempotency | G2 | ~3–4 weeks |
| Front Desk passes release suite on synthetic tenants | G3 | ~5–6 weeks |
| 20 synthetic trials, labor measured | G4 | ~7–8 weeks |
| 30-day pilot complete | G5 | ~12–13 weeks |
| Self-service trial launch (limited) | G6 | ~14 weeks |

## Deliberately deferred

Customer-facing agents beyond Front Desk (until G5); outbound AI voice; HIPAA markets; shared portal identity; multi-provider redundancy (until an ADR-002 trigger fires).
