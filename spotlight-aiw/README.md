# Spotlight AI Workforce (AIW): Autonomous Implementation System

Foundation package for Spotlight Marketing LLC's AI workforce provisioning and management platform, produced under **AUTH-001**. Everything here is **Proposed** until the Founder approves it. Economic figures are **unvalidated targets or estimates**, never demonstrated results.

> This directory is an isolated interim home inside an unrelated repository ([ADR-001](registers/decisions.md#adr-001)). Agents start with [CLAUDE.md](CLAUDE.md).

## AUTH-001 deliverables

| # | Deliverable | Document |
| --- | --- | --- |
| 1 | Executive project charter | [docs/00-executive-charter.md](docs/00-executive-charter.md) |
| 2 | Commercial engineering requirements specification | [docs/01-commercial-requirements.md](docs/01-commercial-requirements.md) |
| 3 | Development lifecycle and phase-gate architecture | [docs/02-lifecycle-and-phase-gates.md](docs/02-lifecycle-and-phase-gates.md) |
| 4 | Proprietary skill library architecture | [docs/03-skill-library-architecture.md](docs/03-skill-library-architecture.md) |
| 5 | Individual skill specification and evaluation framework | [docs/04-skill-specification-framework.md](docs/04-skill-specification-framework.md) + [skills/](skills/) (18 validated specs) |
| 6 | Proposed autonomous implementation architecture | [docs/05-implementation-architecture.md](docs/05-implementation-architecture.md) |
| 7 | Provider research and evaluation methodology | [docs/06-provider-evaluation.md](docs/06-provider-evaluation.md) + [evidence/](evidence/2026-11-30-provider-research.md) |
| 8 | Preliminary unit economics and cost-validation framework | [docs/07-unit-economics.md](docs/07-unit-economics.md) + `tools/unit-economics.mjs` |
| 9 | Security, privacy and operational risk register | [docs/08-risk-register.md](docs/08-risk-register.md) |
| 10 | Repository and governance architecture | [docs/09-repository-and-governance.md](docs/09-repository-and-governance.md) + [CLAUDE.md](CLAUDE.md) |
| 11 | Client portal and existing infrastructure integration strategy | [docs/10-portal-and-infrastructure-integration.md](docs/10-portal-and-infrastructure-integration.md) |
| 12 | Founder decision and authorization register | [registers/founder-decisions.md](registers/founder-decisions.md) + [registers/authorizations.md](registers/authorizations.md) |
| 13 | Prioritized execution roadmap | [docs/11-execution-roadmap.md](docs/11-execution-roadmap.md) |

## DIR-002 — GHL-first direction (2026-11-30)

The Founder selected GoHighLevel as the platform. **[docs/12-ghl-first-direction.md](docs/12-ghl-first-direction.md) is the current authoritative direction**, and it supersedes the conflicting parts of docs 05, 06, 10 and 11.

| Immediate priority | Where |
| --- | --- |
| 1. Verified GHL capability and API coverage matrix | [docs/12 §1](docs/12-ghl-first-direction.md#1-verified-ghl-capability-and-api-coverage-matrix), [evidence/ghl/api/coverage.md](evidence/ghl/api/coverage.md) |
| 2. Agency subscription and permission requirements | [docs/12 §2](docs/12-ghl-first-direction.md#2-agency-subscription-and-permission-requirements) |
| 3. AI subscription and usage cost analysis | [docs/12 §3](docs/12-ghl-first-direction.md#3-ai-subscription-and-usage-cost-analysis), `npm run economics` |
| 4. Snapshot portability and deployment limitations | [docs/12 §4](docs/12-ghl-first-direction.md#4-snapshot-portability-and-the-master-snapshot-system), [snapshots/](snapshots/SLM-AIW-SNAP-001/manifest.json) |
| 5. Specialized skill library | [docs/12 §7](docs/12-ghl-first-direction.md#7-skill-library-revised-to-v020), [skills/](skills/) (22 specs) |
| 6. Master receptionist reference architecture | [docs/12 §5](docs/12-ghl-first-direction.md#5-master-receptionist-reference-architecture-ai-front-desk), [templates/front-desk](templates/front-desk/0.1.0/template.json) |
| 7. Autonomous provisioning feasibility | [docs/12 §6](docs/12-ghl-first-direction.md#6-autonomous-provisioning-feasibility-the-12-step-lifecycle) |
| 8. Revised roadmap, effort, and shortest path to Spotlight's own workforce | [docs/12 §8](docs/12-ghl-first-direction.md#8-revised-roadmap-effort-and-the-shortest-path-to-spotlights-own-workforce) |

## Document map

One authoritative home per topic.

| Topic | Authoritative document |
| --- | --- |
| What is authorized | [registers/authorizations.md](registers/authorizations.md) |
| Architecture decisions | [registers/decisions.md](registers/decisions.md) |
| Commercial decisions | [registers/commercial-decisions.md](registers/commercial-decisions.md) |
| Founder questions + recommendations | [registers/founder-decisions.md](registers/founder-decisions.md) |
| Unresolved items | [registers/open-items.md](registers/open-items.md) |
| Risks + threat model | [docs/08-risk-register.md](docs/08-risk-register.md) |
| Current state | [STATUS.md](STATUS.md) |
| Shared contracts | [schemas/](schemas/) |

## Tooling (Node ≥ 22, no dependencies, no network)

```bash
cd spotlight-aiw
npm run check        # skill-library validation + all tests
npm run economics    # regenerate the unit-economics tables
npm run eval:seed    # run the AIW-S12 scorer on the seed suite (exit 0 = release allowed)

# GHL tooling
node skills/AIW-S05-voice-ai-engineering/scripts/compile-receptionist.mjs <profile.json>   # profile → validated GHL plan
node tools/ghl-api-coverage.mjs <highlevel-api-docs clone>                                 # regenerate API coverage
NODE_USE_ENV_PROXY=1 node tools/capture-doc.mjs fetch <url> <out.md>                         # capture evidence with sha256
```
