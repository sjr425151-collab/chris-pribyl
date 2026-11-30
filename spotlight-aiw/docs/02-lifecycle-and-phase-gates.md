# 02 — Development Lifecycle and Phase-Gate Architecture

**Status:** Proposed. Each phase starts only when the Founder activates its authorization ([register](../registers/authorizations.md)). Readiness to start is not permission to start.

## 1. Gate rules (every phase)

1. **Entry** requires an Active authorization naming the phase, its scope, budget cap (if any), environments, credentials and expiry.
2. **Exit** requires: every deliverable submitted; acceptance criteria met *with evidence*; open items resolved or explicitly carried forward; risk register updated; handoff written; Founder exit approval recorded.
3. A gate can return **Pass**, **Pass with conditions** (named, owned, dated) or **Fail** (remain in phase).
4. Evidence must be reproducible by someone other than the implementer. Automated test passes are necessary but not sufficient where the gate requires measurement (labor, latency, conversion, cost).
5. No phase may begin production exposure (real callers, real numbers, real payments) before **G5**.

## 2. Phase map

| # | Phase | Purpose | Core deliverables | Exit gate (evidence required) |
| --- | --- | --- | --- | --- |
| **P0** | Foundation (AUTH-001) | Governance, architecture, skill-library spec, research method | The 13 AUTH-001 deliverables; registers; skill specs + validator | **G0:** Founder accepts foundation; FD-001…FD-005 answered; dedicated repo decision (FD-002) |
| **P1** | Provider validation spikes | Replace snippet-grade evidence with measured evidence | Verified pricing (direct page captures), latency/quality benchmark on synthetic calls, API-provisioning proof for top 2 voice runtimes, GHL sandbox capability proof | **G1:** Provider ADRs approved with Verified evidence; cost model re-run; spend within cap |
| **P2** | Control plane core | The implementation system itself, no customers | Tenant model + RLS + isolation tests; Workforce Configuration Spec (WCS) schema + validator; provisioning engine (plan/apply, idempotent, dry-run) with provider adapters against sandboxes/stubs; cost ledger; audit log; action gateway | **G2:** Isolation tests, idempotency/replay tests, plan/apply round-trip on synthetic tenants all pass in CI; independent review |
| **P3** | Evaluation harness + AI Front Desk template | Evaluation standards before agents | S12 harness: scenario library, simulated callers, deterministic + rubric scoring, regression baselines; Front Desk template v1 | **G3:** Front Desk passes the release suite on ≥ 5 synthetic tenant archetypes; red-team (prompt-injection, PII, emergency) suite passes; cost per simulated call within budget |
| **P4** | Trial pipeline (sandbox) | End-to-end self-service trial without live callers | Sign-up → eligibility → discovery (S01–S03) → review queue → compile → simulate → provision (sandbox) → activation report; trial entitlements/caps | **G4:** 20 synthetic trials end-to-end; median human review ≤ 15 min measured; caps enforced; teardown verified |
| **P5** | Controlled pilot (Tier 3) | First real callers, design partners | ≤ 5 consenting design-partner businesses (or Spotlight's own test line first); live monitoring; incident runbooks; counsel-approved disclosures | **G5:** 30 days of pilot telemetry: answer rate, escalation correctness, zero cross-tenant incidents, zero unauthorized charges, measured cost/tenant; counsel sign-off |
| **P6** | Self-service trial launch | Product-led acquisition at limited volume | Public trial flow, Stripe conversion (explicit authorization), portal touchpoints, S16 conversion instrumentation | **G6:** Trial cost and labor within targets on ≥ 25 trials or remediation plan approved |
| **P7** | Full workforce (agents 2–5) | Expand template set | Lead Response → Appointment Mgmt → Follow-Up → Executive Intelligence, each with its own eval suite and ownership contract tests | **G7 (per agent):** agent release suite + cross-agent conflict suite pass; pilot evidence on ≥ 3 tenants |
| **P8** | Scale and optimize | Ongoing | S14 cost optimization, S15 ROI reporting, S17 monitoring maturity, S18 lifecycle automation | Per-cycle authorization |

**Sequencing rationale:** the implementation system (P2), evaluation standards (P3) and trial pipeline (P4) come **before** any customer-facing agent goes live (P5). Agents 2–5 (P7) reuse the proven pipeline instead of being hand-built. P1 can partly run in parallel with P2 because adapters sit behind interfaces.

## 3. Release governance for agent templates and skills (all phases)

Every change to an agent template, prompt, knowledge-compilation rule or skill is a **release** with:

| Stage | Gate |
| --- | --- |
| Author | Spec updated; version bumped (semver; [04 §6](04-skill-specification-framework.md#6-versioning-and-change-governance)) |
| Verify | Deterministic validation + unit tests (CI) |
| Evaluate | Release eval suite vs. the current baseline; no regression beyond tolerance on any **critical** scenario (emergency, consent, PII, escalation, booking correctness) |
| Approve | Reviewer ≠ author; Founder for Major versions or policy-affecting changes |
| Roll out | Canary to synthetic tenants → 1 pilot tenant → cohort; tenant pins a template version |
| Monitor | S17 watches answer rate, escalation rate, sentiment, cost; auto-rollback triggers defined |
| Rollback | Re-pin the previous version (provisioning is idempotent, so re-apply restores it) |

## 4. Work-package isolation

- One work package (WP) per branch; a WP declares its **file ownership** (directories it may change) and dependencies.
- Parallel WPs may not own the same files. Shared contracts (`schemas/`) change only in a dedicated contract WP.
- WP IDs: `WP-<phase>-<nn>` (e.g. `WP-P2-03 provisioning engine`).

## 5. Phase-specific authorization needs (summary)

Detailed in the [authorization register](../registers/authorizations.md) as Proposed drafts:

| Phase | New authority required |
| --- | --- |
| P1 | Sandbox/test accounts with named providers; spend cap (recommended ≤ $150); network allowlist for provider domains; test numbers owned by Spotlight; no customer data |
| P2 | New dedicated repo (FD-002); new Supabase project for AIW (non-production) and dev Vercel project |
| P3 | LLM API spend cap for simulation (recommended ≤ $100/month during P3) |
| P4 | GHL test sub-account(s) (cost check first, per marketing-web TS-01 precedent); Stripe **test mode** |
| P5 | Tier 3: live numbers, real callers, counsel sign-off, pilot agreements, production Supabase project |
| P6 | Tier 3: live Stripe products/prices (Owner creates), public trial page, A2P registrations per tenant |
