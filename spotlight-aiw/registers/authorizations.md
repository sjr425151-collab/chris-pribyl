# Authorization Register (AIW namespace)

The authoritative list of permitted work for the Spotlight AI Workforce project. Only the Founder can set an entry **Active** or **Closed**; agents may add **Proposed** drafts. IDs are AIW-scoped and unrelated to the portal's or marketing-web's AUTH IDs.

| ID | Phase | Status | Issued | Closed |
| --- | --- | --- | --- | --- |
| AUTH-001 | P0 Foundation | **Active** | 2026-11-30 | — |
| AUTH-002 | P1 Provider validation spikes | Proposed (draft) | — | — |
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

## AUTH-002 (Proposed draft) — P1 Provider validation spikes

- **Scope:** (1) capture provider pricing/terms pages directly (requires network allowlist additions for provider domains); (2) create **sandbox/test** accounts with GHL (test sub-account), Retell, and optionally Vapi/Telnyx; (3) buy **one** Spotlight-owned test phone number per runtime; (4) run ≤ 150 synthetic calls between Spotlight-owned numbers using a fictional business; (5) measure latency, scenario pass rates and cost; (6) tear down.
- **Budget cap (proposed):** $150 total across all providers; stop at 80%.
- **Credentials:** entered by the Founder through the environment's secure mechanism; test/sandbox only.
- **Exclusions:** real customer data; calls or messages to anyone except Spotlight-owned test numbers; A2P submissions; changes to Spotlight's production GHL location; live Stripe.
- **Stop conditions:** any unexpected charge; any provider requiring a contract or minimum above the cap; any sign that a production asset was touched.

## AUTH-003 (Proposed draft) — Dedicated repository migration

- **Scope:** create (Founder) a private `spotlight-ai-workforce` repo; migrate `spotlight-aiw/` contents with a SHA-256 manifest; apply branch protection (Founder); enable CI from `ci/aiw-ci.yml.proposed`.
- **Exclusions:** importing KINFORM files or history; modifying `chris-pribyl` beyond a pointer note.

## AUTH-004 (Proposed outline) — P2 Control plane core

- **Scope:** new AIW Supabase **staging** project and Vercel project; tenant model, RLS, isolation tests; WCS schema v1; provisioning engine with stub adapters; cost ledger; audit; action gateway; CI.
- **Requires first:** AUTH-003 complete; ADR-003/005/007/008 Approved.
