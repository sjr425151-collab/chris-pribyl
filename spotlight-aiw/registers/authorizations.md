# Authorization Register (AIW namespace)

The authoritative list of permitted work for the Spotlight AI Workforce project. Only the Founder can set an entry **Active** or **Closed**; agents may add **Proposed** drafts. IDs are AIW-scoped and unrelated to the portal's or marketing-web's AUTH IDs.

| ID | Phase | Status | Issued | Closed |
| --- | --- | --- | --- | --- |
| AUTH-001 | P0 Foundation | **Active** | 2026-11-30 | — |
| DIR-002 | Founder Architectural Direction — GHL-First | **Binding direction** (scope stays within AUTH-001 development limits) | 2026-11-30 | — |
| DIR-003 | Founder architectural review & sandbox direction; FD-023 answered (Starter) | **Binding direction** | 2026-11-30 | — |
| DIR-004 | Founder review: FD-033, FD-029, FD-032 approved with conditions; Starter retained | **Binding direction** | 2026-11-30 | — |
| AUTH-002 | P1 GHL sandbox on the Starter plan (revised for DIR-003) | **Prepared — at the credential/Founder-prerequisite boundary** (procedure: docs/15) | — | — |
| AUTH-003 | Repository migration | Proposed (draft) | — | — |
| AUTH-004 | P2 Control plane core | Proposed (outline) | — | — |

---

## AUTH-001

- **Source:** Founder commission "SPOTLIGHT AI WORKFORCE — AUTH-001 — Autonomous Implementation System Foundation", 2026-11-30.
- **Scope (as authorized):** foundation planning, research, architecture proposals, governance preparation and internal skill development **within an isolated development environment**; inspect available tools, skills, repositories and authorized development resources; produce the 13 required deliverables; surface uncertainties, commercial decisions and authorization requirements with recommendations.
- **Exclusions (as authorized):** production deployments; live customer telephone routing changes; paid provider purchases; live payment transactions; modification of existing Spotlight production infrastructure; unauthorized access to customer information; unapproved external communications; irreversible infrastructure changes.
- **Interpretation recorded this session (Proposed, for Founder confirmation):**
  - "Isolated development environment" = the `spotlight-aiw/` directory on the assigned branch of `chris-pribyl`, plus local scripts with synthetic data ([ADR-001](decisions.md#adr-001)).
  - Read-only inspection covered: cloning the two Spotlight repos for reading, and **metadata-only** listing of Supabase projects, Vercel teams/projects, Stripe accounts (sandbox, `livemode:false`), Cloudflare Workers and Resend domains (the Resend call failed on permissions). No customer records, contacts, payments or logs were read.
  - Public-web research by sub-agents (search only; no sign-ups).
- **Closure condition:** Founder accepts the foundation (FD-001) and records the G0 exit.

---

## DIR-002

- **Source:** Founder Architectural Direction — GHL-First Implementation, 2026-11-30.
- **Binding content:** GHL-first; custom development only where necessary; native GHL capabilities prioritized; master snapshot system SLM-AIW-SNAP-001/002/003; 12-step autonomous lifecycle; 20 priority skills; proportionate effort; eight immediate priorities. Commercial targets remain subject to validation.
- **Limits restated by the directive:** no subscription purchases, production changes, live routing or live financial transactions without explicit authorization.
- **Response:** [docs/12](../docs/12-ghl-first-direction.md); [ADR-011](decisions.md#adr-011).
- **Environment change made under this directive:** added `help.gohighlevel.com`, `marketplace.gohighlevel.com`, `www.gohighlevel.com` and `highlevel.stoplight.io` to the personal `chris-pribyl` cloud environment's network allowlist. This was documentation access only, approved by the Founder through the environment approval prompt.

## DIR-003

- **Source:** EverStaff Founder Architectural Review & Sandbox Direction, plus the FD-023 confirmation, 2026-11-30.
- **Accepted:** GHL-first architecture; deterministic compiler; versioned profiles and templates; official schema validation; GHL-native evaluation data; SNAP-001 with four dormant agents; entitlement-controlled expansion; API industry presets; native billing tested before custom billing; continued work on the 22-skill library.
- **Naming:** customer-facing product **EverStaff**, a Spotlight Marketing LLC product package. Product ID **SLM-AIW-001**.
- **Approved spend:** one isolated test number at the documented cost. Sandbox maximum $50.
- **Not approved:** FD-027 as originally written. The revision is in [docs/13 §2](../docs/13-sandbox-safety-and-upgrade-gate.md#2-revised-fd-027-minimum-operational-safety-controls).
- **FD-023:** Spotlight is on the **$97 Starter plan**; no upgrade is authorized. No additional recurring commitment without separate approval.
- **Excluded:** subscription upgrades, additional purchases, production routing changes, modifications to the existing CRM, live customer communications, live financial transactions, and any change to the official business number.
- **Response:** [docs/13](../docs/13-sandbox-safety-and-upgrade-gate.md), [docs/14](../docs/14-economic-reconciliation.generated.md).

## DIR-004

- **Source:** EverStaff Founder Review & Controlled Sandbox Preparation, 2026-11-30. Commit `e1f695b` is accepted as the baseline.
- **FD-033 approved:** the lightweight Ops Monitor, with nine requirements (mapped in [docs/13 §2.1](../docs/13-sandbox-safety-and-upgrade-gate.md#21-fd-033-approved-how-the-ops-monitor-meets-each-requirement)). Grokbot is not a launch dependency.
- **FD-029 approved:** an isolated, non-production EverStaff Stripe test environment, preferably a separate sandbox in Spotlight's existing organization, fully isolated from the portal. No live transactions, new production merchant accounts or recurring commitments.
- **FD-032 approved:** GHL Payments as the working billing architecture, subject to live sandbox verification, preserving the nine listed commercial properties.
- **Unchanged:** Starter plan, no upgrade; AUTH-002 held at the credential/Founder boundary. Credentials only through the secure mechanism. No production or official-number changes.
- **Response:** [docs/15](../docs/15-founder-setup-procedure.md) (setup procedure); docs/13 updates; [docs/14 v2](../docs/14-economic-reconciliation.generated.md); Ops Monitor, payment processor and suspension CLI (offline-verified).

## AUTH-002 (Prepared, revised for DIR-003): GHL sandbox on the Starter plan

**Supersedes the DIR-002 draft below.**

- **Execution plan:** [docs/13 §4](../docs/13-sandbox-safety-and-upgrade-gate.md#4-sandbox-execution-plan-starter-plan-auth-002).
- **Activation conditions:**
  1. FD-028: sub-account slots confirmed.
  2. The master and t0 sub-accounts exist (created by the Founder in the UI).
  3. A t0 Private Integration Token has been provided through the secure mechanism.
  4. Wallet recharge set to its minimum.
- **Budget:** $50 maximum, **including the test number**. Alert at $25; **hard stop at $35** (`tools/sandbox-meter.mjs`). Founder wallet readings at the S4, S5 and S6 checkpoints and at the end.
- **Approved purchase:** one LC number in t0 (DIR-003). Releasing or keeping it at the end is FD-031.
- **Still separately required:** FD-029 (EverStaff Stripe sandbox connected to t0, for billing tests) and approval of the written question to GHL Support.

## (Superseded by the DIR-003 revision above) AUTH-002 draft for DIR-002: P1 GHL sandbox validation

- **Scope:**
  1. Founder confirms the agency plan (FD-023) and creates a Marketplace app or Private Integration Token with the scopes in [docs/12 §2](../docs/12-ghl-first-direction.md#2-agency-subscription-and-permission-requirements).
  2. Create the master build sub-account and a test tenant sub-account (no production data).
  3. Build SNAP-001 from its manifest.
  4. Run the provisioning executor against test sub-accounts only.
  5. Run Voice AI Web Call tests and S12 scoring.
  6. Verify the SaaS Configurator questions (docs/12 §6.1) **without** creating live prices.
  7. Ask GHL Support in writing about the Voice AI concurrency limit (OPEN-015). This is an external communication and is listed here for approval.
- **Budget cap (proposed):** ≤ $50 GHL usage (wallet); stop at 80%. **No plan upgrade** inside this authorization.
- **Credentials:** entered by the Founder through the environment's secure mechanism (network secret for `services.leadconnectorhq.com`); never in chat or the repository.
- **Exclusions:**
  - Spotlight's production location and its numbers, workflows, widget and A2P campaign
  - number purchases (FD-024, Tier 3)
  - real customer data
  - calls or messages to anyone except Spotlight-owned phones
  - A2P submissions
  - live Stripe and live SaaS plans
- **Stop conditions:** unexpected charge; any write that touches a non-test sub-account; GHL rejecting a documented-valid payload (record a finding first).

## AUTH-003 (Proposed draft) — Dedicated repository migration

- **Scope:** create (Founder) a private `spotlight-ai-workforce` repo; migrate `spotlight-aiw/` contents with a SHA-256 manifest; apply branch protection (Founder); enable CI from `ci/aiw-ci.yml.proposed`.
- **Exclusions:** importing KINFORM files or history; modifying `chris-pribyl` beyond a pointer note.

## AUTH-004 (Proposed outline) — P2 Control plane core

- **Scope:** new AIW Supabase **staging** project and Vercel project; tenant model, RLS, isolation tests; WCS schema v1; provisioning engine with stub adapters; cost ledger; audit; action gateway; CI.
- **Requires first:** AUTH-003 complete; ADR-003/005/007/008 Approved.
