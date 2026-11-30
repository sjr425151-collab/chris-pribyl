# 09 — Repository and Governance Architecture

**Status:** Proposed. Follows the conventions already proven in `spotlight-marketing-web` and `spotlight-client-portal`, adapted to a platform that will hold customer data and money flows.

## 1. Repository architecture

### 1.1 Interim (AUTH-001)

`sjr425151-collab/chris-pribyl` / `spotlight-aiw/` on branch `claude/spotlight-ai-workforce-foundation-b73lk3` ([ADR-001](../registers/decisions.md#adr-001)). Documentation, schemas and local tooling only. **Do not merge into KINFORM's `main`.**

### 1.2 Target (Proposed, FD-002)

A dedicated **private** repository `spotlight-ai-workforce`, migrated by a controlled, hash-verified copy (the precedent is marketing-web AUTH-001-M). Proposed layout:

```
CLAUDE.md  README.md  STATUS.md
docs/            numbered authoritative specs (this set)
registers/       authorizations, decisions (ADR), commercial-decisions (CDR), founder-decisions (FD), open-items
handoffs/        session handoffs
evidence/        research captures, measurement outputs (hashed)
schemas/         shared contracts: wcs, events, transcript, skill-spec
skills/          AIW-S01…S18 (spec.json, SKILL.md, references, scripts, evals)
templates/       agent templates (versioned): front-desk, lead-response, appointments, follow-up, exec-intel
apps/control-plane/   (P2+) Next.js app + API
services/        (P2+) provisioning engine, gateway, workers
adapters/        (P2+) ghl, voice-runtime-*, telephony-*, stripe, llm
evals/           (P3+) scenario library, baselines, reports
tools/           deterministic scripts (validators, models)
.github/         CI workflows, CODEOWNERS, PR template
```

## 2. Documentation hierarchy and precedence

1. Founder directives and Active entries in the authorization register.
2. Approved decisions (ADR, CDR, FD).
3. Approved specifications in `docs/`.
4. `CLAUDE.md`.
5. Handoffs and STATUS (current state only).

Each topic has one authoritative document ([README map](../README.md#document-map)). A conflict between documents is recorded as an open item and escalated; it is never resolved silently.

## 3. Registers

| Register | ID scheme | Who writes | Who approves |
| --- | --- | --- | --- |
| Authorizations | `AUTH-nnn` (AIW namespace) | Agents draft as Proposed | Founder activates/closes |
| Architecture decisions | `ADR-nnn` | Agents | Founder (Major) / reviewer (Minor) |
| Commercial decisions | `CDR-nnn` | Agents draft options | Founder only |
| Founder decisions | `FD-nnn` | Agents frame question + recommendation | Founder answers |
| Open items | `OPEN-nnn` | Anyone | Owner named per item |
| Risks | `RISK-nnn` | Anyone | Reviewed at each gate |

IDs are never reused or renumbered. Cross-project references are always qualified (e.g. "portal OI-67", "marketing-web DEC-010").

## 4. Agent delegation and responsibility boundaries (development agents)

| Role | May | May not |
| --- | --- | --- |
| Main session (lead engineer agent) | Plan WPs, allocate IDs, write docs/code within authorization, spawn bounded sub-agents, open PRs on request | Approve, merge, activate authorizations, spend, touch production |
| Research sub-agent | Public-web research; return graded evidence | Write to repos; sign up; contact anyone |
| Explore/review sub-agent | Read-only analysis of named paths | Modify files |
| Implementation sub-agent (P2+) | Edit only its WP's owned paths in an isolated worktree | Touch shared contracts outside a contract WP |
| Independent reviewer | Review a PR against specs and evidence | Review its own work |

Delegation rules: one brief per sub-agent with explicit scope and exclusions; at most three concurrent sub-agents unless the authorization says otherwise; sub-agent findings are re-checked against primary sources before they enter a decision.

## 5. Context-window management

### 5.1 Checkpoints
Update STATUS.md and commit at: each completed deliverable; before any long research or tool fan-out; when roughly 60% of the context budget is used; and before ending a session.

### 5.2 Context hygiene
- Read only what the active task needs; prefer `spec.json` and section anchors to whole documents.
- Delegate wide reads (whole-repo surveys, web research) to sub-agents and keep their conclusions, not file dumps.
- Large evidence goes in `evidence/`, summarized in the authoritative doc with a link.

### 5.3 Recovery
A new session follows CLAUDE.md §1. If the branch or commit differs from STATUS.md, stop and reconcile. Lost uncommitted work is rebuilt from the handoff, never guessed.

### 5.4 Handoff template

```markdown
# Handoff — <date> — <topic>
- Authorization: AUTH-nnn   Phase: Pn   Branch: <name>   Last commit: <sha>   PR: <link or none>
## Completed (with evidence)
## In progress / not finished
## Decisions (ADR/CDR/FD) and open items raised (OPEN)
## Verification performed and actual results
## Risks and blockers
## Next actions (owner)
## Prohibited actions: none occurred / <describe>
```

## 6. Testing and verification standards

| Level | Required for | Notes |
| --- | --- | --- |
| Static (lint, types, schema, skill-spec validator) | Every change | CI-blocking |
| Unit + deterministic tests | Every code change | CI-blocking |
| Isolation tests (cross-tenant) | Every table, storage path, query path | Never skipped or disabled |
| Webhook signature/idempotency/replay tests | Every webhook consumer | Never skipped |
| Adapter tests against **local stub servers** exercising the real request path | Every provider adapter | Portal rule adopted (mocked functions alone are insufficient) |
| Eval suites (S12 L2–L4) | Every template/skill release | Critical scenarios zero-tolerance |
| Pilot evidence (L5) | Production readiness gates | Measured, not asserted |

**Passing automated tests is not production readiness.** A readiness claim needs gate evidence: pilot telemetry, cost actuals, labor measurements, counsel sign-off, and an operational runbook exercised in a drill.

## 7. Resource usage and performance controls

- Per-session: bounded sub-agents (≤ 3), no polling loops, no speculative large fetches.
- Per-environment: LLM spend caps per authorization; provider sandboxes with budget alerts; automatic teardown of test resources.
- Per-tenant (runtime): budgets and breakers (CR-ECO-06); concurrency caps; probe budgets.

## 8. CI/CD and release governance (Proposed)

- Branch per WP; PRs only; `main` protected (required checks, required review, no force-push) — a Founder setting (FD-002).
- **CI result** aggregate check: lint, types, unit, skill validator, isolation, webhook, adapter-stub, secret scan, dependency audit; eval suites on template/skill changes.
- Pinned dependency versions, verified when introduced (portal OI-11 practice).
- Environments: `dev` (local), `staging` (sandbox providers, test mode, synthetic tenants), `production` (Tier 3). No live credential outside production.
- Deployments to production only by the Founder, or by automation the Founder authorizes per release; every release has a rollback plan and a recorded version for each template.
- *Interim note:* this directory has no CI because a root `.github/workflows` in `chris-pribyl` would run against KINFORM. The proposed workflow is in [`ci/aiw-ci.yml.proposed`](../ci/aiw-ci.yml.proposed) for the dedicated repo.

## 9. Production access restrictions

- Named humans only; MFA; least privilege; break-glass account with an audited procedure.
- Agents never hold production credentials. Production operations run from deployed services with scoped service identities.
- Customer data access is ticketed (reason, tenant, duration) and audited.
- Provider dashboards (GHL agency, Stripe live, voice runtime) are Founder-owned; changes are Tier 3/4.

## 10. Evidence and completion reporting

Every completion report states: the authorization; what was done; evidence (commands and outputs, hashes, links); what was **not** done or not run; deviations; open items raised; and whether any prohibited action occurred. Claims carry status labels (CLAUDE.md §2.2).
