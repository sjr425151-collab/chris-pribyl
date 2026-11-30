# 03 — Proprietary Skill Library Architecture

**Status:** Proposed. Specification standard: [04](04-skill-specification-framework.md). Machine-readable specs: [`skills/`](../skills/). Validator: `node tools/validate-skills.mjs`.

## 1. Two kinds of capability — never conflated

| | **Development-time skill** | **Production runtime capability** |
| --- | --- | --- |
| What | A Claude-compatible skill (`SKILL.md` + references + scripts + evals) used by engineers and AI agents **while building, configuring and reviewing** | Versioned code/config executed by the AIW control plane and workers **to serve tenants** |
| Runs in | Claude Code / agent sessions in a development environment | AIW services (serverless functions, durable workflows, voice runtime), with no Claude Code session |
| Authority | Proposes artifacts; never acts on production | Acts within the tenant's approved Workforce Configuration Spec (WCS) and the action gateway's policy |
| Output | Reviewed artifacts: templates, schemas, compiled configs, eval reports, PRs | Customer-facing behavior, provisioning operations, reports |
| Failure impact | Wasted effort; caught at review | Customer-facing; must fail safe |

**Rule DR-1:** no production path may require a live development session. Anything a skill does that production needs becomes a runtime capability: code, tests and a deployed version. A skill may *generate or validate* runtime artifacts; it never *is* the runtime.

**Rule DR-2:** LLM calls in production go through the AIW model gateway (pinned model IDs, budgets, logging, fallbacks), never through an agent harness that has filesystem or shell tools.

## 2. Library layout

```
skills/
  _schema/skill-spec.schema.json   # contract every spec must satisfy (04)
  _template/                       # starter SKILL.md + spec.json
  AIW-S01-business-discovery/
    spec.json                      # machine-readable spec (all 12 required sections)
    SKILL.md                       # progressive-disclosure entry point (only when a dev-time component exists and is built)
    references/                    # loaded on demand
    scripts/                       # deterministic helpers (no network unless the spec permits it)
    evals/                         # scenarios + expected outcomes + scorer config
  ...
tools/validate-skills.mjs          # deterministic validator run locally and in CI
```

**Progressive disclosure:** `SKILL.md` front-matter (name + description) is all an agent loads up front. The body holds the procedure; `references/` holds detail loaded only when a step needs it; `scripts/` holds work that must be deterministic (validation, scoring, diffing), so it is not re-derived by the model.

## 3. The eighteen skills

Legend: **D** = dev-time skill, **R** = runtime capability, **D+R** = both. Priority = build order (P0 = needed before any customer-facing agent).

| ID | Skill | Kind | Runtime capability it governs | Reuse first | Priority |
| --- | --- | --- | --- | --- | --- |
| AIW-S01 | Business intelligence & discovery | D+R | Discovery job: public website/GBP crawl → business profile draft | `deep-research` pattern (dev); crawler is new code | P1 |
| AIW-S02 | Business knowledge extraction | D+R | Extractor: profile → structured facts (hours, services, pricing, policies, service area) with provenance | `claude-api` structured outputs | P1 |
| AIW-S03 | Knowledge base engineering | D+R | KB compiler: facts → chunked, versioned, tenant-scoped KB (pgvector) + FAQ canon | `supabase-postgres-best-practices` (pgvector, RLS) | P1 |
| AIW-S04 | Agent prompt engineering | D | Template authoring; prompts compiled from template + WCS, never hand-written per tenant | `claude-api` (prompting, caching, model-migration, prompt-audit) | P0 |
| AIW-S05 | Conversational voice engineering | D+R | Voice persona, turn-taking, barge-in, latency budget, disclosure lines | Provider docs (P1) | P1 |
| AIW-S06 | Telephony configuration & routing | D+R | Number provisioning, forwarding instructions, fallback routing, after-hours rules | — (new; Tier 3 at runtime) | P1 |
| AIW-S07 | CRM integration engineering | D+R | GHL adapter: contacts, opportunities, tags, notes, conversations | GHL spike evidence (marketing-web technical/04, 07) | P1 |
| AIW-S08 | Calendar & scheduling integration | D+R | GHL calendar adapter: availability, book, reschedule, cancel; double-booking guard | — | P2 |
| AIW-S09 | Workflow & automation engineering | D+R | Durable workflow definitions (provisioning, follow-up sequences); consent-gated messaging | — | P1 |
| AIW-S10 | Multi-agent orchestration | D+R | Ownership/lease ledger, event bus contracts, conflict resolution ([05 §4](05-implementation-architecture.md#4-workforce-responsibility-model)) | — | P0 |
| AIW-S11 | Autonomous client provisioning | D+R | Provisioning engine: WCS → plan → apply (idempotent) → verify → activate | `supabase` skill for DB parts | P0 |
| AIW-S12 | Agent evaluation & simulation | D+R | Eval harness: scenario library, simulated callers, scorers, regression baselines, release gates | `claude-api` build-eval / eval-audit; `skill-creator` eval loop for skills | **P0 (pilot built in AUTH-001)** |
| AIW-S13 | Security, privacy & compliance | D+R | Policy engine, PII redaction, retention jobs, consent checks, isolation tests | `security-review`, `supabase` (RLS), marketing-web docs/07 (A2P) | P0 |
| AIW-S14 | Performance & cost optimization | D+R | Cost ledger, budgets, circuit breakers, model/route tuning | `claude-api` cost-optimize / latency-optimize | P1 |
| AIW-S15 | Automated ROI measurement | D+R | Outcome attribution from logged events, ROI report with labeled estimates | `dataviz`, `xlsx`/`pdf` for report output | P2 |
| AIW-S16 | Product-led trial conversion | D+R | Trial entitlements, value-evidence surfaces, explicit-authorization checkout | Stripe MCP (docs/planner, test mode only) | P1 |
| AIW-S17 | Continuous monitoring & recovery | D+R | Synthetic call probes, SLOs, alerting, automated failover/rollback | Sentry MCP; portal alert patterns | P1 |
| AIW-S18 | Client lifecycle administration | D+R | Onboarding, plan changes, pause, cancellation, teardown, data export/deletion | Portal lifecycle patterns (reference only) | P2 |

## 4. Existing resources evaluated (AUTH-001 inventory)

| Resource | Available | Use in AIW | Decision |
| --- | --- | --- | --- |
| `skill-creator` skill | Yes | Authoring and benchmarking dev-time skills | **Reuse**: do not build a skill-authoring skill |
| `claude-api` skill | Yes | Model IDs, pricing, caching, evals, cost/latency optimization | **Reuse** in S04, S12, S14 |
| `deep-research` skill | Yes | Dev-time discovery research pattern | **Reuse** for S01's dev component; production crawler is new code |
| `supabase`, `supabase-postgres-best-practices` | Yes | RLS, pgvector, migrations, queues | **Reuse** in S03, S11, S13 |
| `security-review`, `code-review` | Yes | Change review | **Reuse** in release governance |
| `dataviz`, `xlsx`, `pdf`, `docx` | Yes | Report rendering | **Reuse** in S15 |
| Stripe MCP (sandbox account only, `livemode:false`) | Yes | Docs search, implementation planner | **Reuse** in dev only; no writes without Tier 2 authorization |
| Sentry, Vercel, Supabase, Cloudflare MCPs | Yes (metadata) | Observability, hosting, DB | Reuse later under authorizations |
| Resend MCP | Connector needs reconnect (permissions error) | Transactional email | Open: OPEN-006 |
| GoHighLevel connector | **Not available** | CRM/phone/calendar | Adapter is new code via the GHL API (P1 spike) |
| marketing-web GHL widget spike + A2P compliance (docs/07) | Yes (read-only) | Consent rules, GHL behaviors | **Reuse as reference**; rules GC-1…GC-7 adopted ([08](08-risk-register.md)) |
| Client portal contracts (domain events, outbox, audit, Stripe idempotency) | Yes (read-only) | Design patterns | **Adopt patterns, do not share code or DB** ([10](10-portal-and-infrastructure-integration.md)) |

## 5. What must be developed (new)

1. WCS schema and validator (S11) — the single source of tenant configuration.
2. Eval harness (S12) — **pilot built in AUTH-001** with a deterministic scorer and tests.
3. Ownership ledger and action gateway (S10, S13).
4. Provider adapters (S06, S07, S08, voice runtime) behind portable interfaces.
5. Cost ledger and unit-economics model (S14) — **model script built in AUTH-001** (`tools/unit-economics.mjs`).
6. Discovery/extraction/KB pipeline with untrusted-content fencing (S01–S03).

## 6. Ownership

Each skill has exactly one owning role (`owner` in `spec.json`). Until staffing exists, the owner is "Engineering (AI agent) under Founder approval". Changing a skill's authority boundaries always needs Founder approval ([04 §6](04-skill-specification-framework.md#6-versioning-and-change-governance)).
