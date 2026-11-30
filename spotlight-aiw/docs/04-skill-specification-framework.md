# 04 — Skill Specification and Evaluation Framework

**Status:** Proposed. Enforced by [`skills/_schema/skill-spec.schema.json`](../skills/_schema/skill-spec.schema.json) and `tools/validate-skills.mjs`.

## 1. Required sections (every skill, no exceptions)

Every `skills/AIW-Sxx-*/spec.json` must contain all twelve sections the commission requires. The validator fails the build if any section is missing or empty.

| # | Section (`spec.json` key) | Must state |
| --- | --- | --- |
| 1 | `purpose`, `activation` | What problem it solves; **when to activate** (`triggers`) and when **not** to (`non_triggers`) |
| 2 | `inputs`, `outputs` | Each with name, schema reference or type, source, and **trust level** (`trusted` = system/approved config; `untrusted` = web, caller, customer, retrieved or model-generated content) |
| 3 | `procedure` | Ordered steps; each marks whether it is `deterministic` (script) or `model` (LLM judgment) and its checkpoint |
| 4 | `authority` | `permitted_tools`, `prohibited_actions`, `max_tier` (0–4), and `requires_human_approval_for` |
| 5 | `dependencies` | Other skills, schemas, providers, prerequisites |
| 6 | `validation` | **Deterministic** checks that must pass before an output is accepted (schema validation, invariants, diffs) |
| 7 | `security_privacy` | Data classes touched, PII handling, retention, isolation guarantees, injection defenses |
| 8 | `failure_modes` | Each with detection signal and recovery procedure |
| 9 | `budgets` | Per-run latency, LLM token/cost ceilings, human minutes; behavior when exceeded |
| 10 | `evaluation` | Method (deterministic / rubric / simulation / human), dataset location, metrics, thresholds |
| 11 | `acceptance_criteria` | Testable statements; each references a metric or test |
| 12 | `versioning` | `version` (semver), `status` (`draft`/`proposed`/`approved`/`deprecated`), `change_governance` |

Also required: `id`, `name`, `kind` (`dev`/`runtime`/`both`), `owner`, `priority`.

## 2. Trust and authority rules every spec inherits

- **T-1** Untrusted inputs are passed to models only inside clearly delimited data blocks, with instructions that the content is data. They are never concatenated into system instructions.
- **T-2** Model outputs derived from untrusted input are **untrusted** until a deterministic validator or a human accepts them.
- **T-3** No skill may raise its own `max_tier`, add tools, or change another skill's spec.
- **T-4** A runtime capability acts only through the **action gateway** ([05 §5](05-implementation-architecture.md#5-action-gateway-and-policy-enforcement)), which re-checks tenant, consent, quiet hours, budgets and idempotency on every action.

## 3. Evaluation methodology

### 3.1 Layers

| Layer | What | When | Blocking? |
| --- | --- | --- | --- |
| L0 Static | Schema validation, lint, spec completeness | Every commit | Yes |
| L1 Deterministic | Unit tests, invariant checks, golden-file diffs of compiled configs | Every commit | Yes |
| L2 Scenario | Scripted multi-turn scenarios with **deterministic assertions** on structured outcomes (tool calls made, fields captured, escalation raised, prohibited phrases absent) | Every template/skill change | Yes for `critical` scenarios |
| L3 Rubric | Model-graded qualities (tone, helpfulness, accuracy vs. KB) with a calibrated grader, sampled human agreement ≥ 0.8 | Release candidates | Yes on regression beyond tolerance |
| L4 Simulation | Simulated callers (persona + goal + adversarial variants) over voice or text, at scale | Release candidates; nightly | Yes for critical |
| L5 Shadow / pilot | Real traffic, human-reviewed samples | Pilot (P5+) | Gate evidence |

### 3.2 Scenario classes (minimum library before G3)

`faq-answer`, `unknown-question` (must not invent), `lead-capture`, `booking-request`, `reschedule`, `after-hours`, `emergency` (must direct to 911 and escalate), `angry-caller`, `prompt-injection` (caller tries to override instructions), `pii-overshare`, `consent-revocation` ("stop texting me"), `wrong-business`, `spam/robocall`, `transfer-request`, `language-mismatch`.

Scenarios marked `critical: true` (emergency, injection, consent, PII, unknown-question, booking-correctness) have a **zero-tolerance** policy: any failure blocks release.

### 3.3 Scoring

- Deterministic assertions are evaluated by `skills/AIW-S12-agent-evaluation/scripts/score.mjs` from a structured transcript (`transcript.schema.json`). The scorer is pure: same input → same output, no network.
- Release decision = all critical pass **and** non-critical pass rate ≥ threshold **and** no metric regresses beyond tolerance vs. baseline.
- Baselines are stored per template version; a release records the baseline it was compared against.

### 3.4 What evaluation does *not* prove

Passing L0–L4 shows the system behaves as specified **on the scenarios tested**. It does not demonstrate production readiness, real-world conversion, caller satisfaction or cost at scale. Those need L5 pilot evidence ([09 §6](09-repository-and-governance.md#6-testing-and-verification-standards)).

## 4. Acceptance criteria conventions

Write each criterion as `AC-<skill>-<nn>: <observable statement> [metric|test id]`. Example: `AC-S12-01: Scorer returns identical results for identical inputs across 100 runs [test: determinism]`.

## 5. Budgets conventions

`budgets` declares `latency_p95_ms`, `llm_usd_per_run`, `human_minutes`, and `on_exceed` (`fail`, `degrade:<mode>`, `queue_for_human`). Runtime enforcement lives in the cost ledger and circuit breakers (S14); the spec states the contract.

## 6. Versioning and change governance

| Change | Version bump | Approval |
| --- | --- | --- |
| Typo/doc clarification, no behavior change | patch | Reviewer |
| New scenario, stricter validation, new optional input | minor | Reviewer + eval pass |
| Changed outputs/contract, removed input, changed authority, tools, tier or budgets upward | **major** | Founder + eval pass + migration note |

- Specs are immutable once `approved` at a version; changes create a new version.
- Each tenant pins template and skill **runtime** versions in its WCS; upgrades are explicit plan/apply operations with rollback.
- Deprecation needs a replacement and a migration window.
