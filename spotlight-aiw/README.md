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
```
