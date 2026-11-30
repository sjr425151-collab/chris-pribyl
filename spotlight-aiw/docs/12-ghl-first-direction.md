# 12 — GHL-First Implementation Direction

**Status:** Binding direction from the Founder ([DIR-002](../registers/authorizations.md#dir-002), 2026-11-30), recorded as [ADR-011](../registers/decisions.md#adr-011). The engineering content below is **Proposed** unless marked **Verified**.
**Authority:** this document supersedes the conflicting parts of [05](05-implementation-architecture.md), [06](06-provider-evaluation.md), [10](10-portal-and-infrastructure-integration.md) and [11](11-execution-roadmap.md) (§8). Each of those files has a banner pointing here.

**Evidence base (captured 2026-11-30):**

| Source | Coverage | Grade |
| --- | --- | --- |
| GHL OpenAPI specs at commit `0af86a4` ([coverage](../evidence/ghl/api/coverage.md): 576 operations, 41 apps) | What the API exposes | V |
| 122 help-center captures ([pricing](../evidence/ghl/pricing/), [snapshots](../evidence/ghl/snapshots/), [agents](../evidence/ghl/agents/)), each with URL, sha256 and page-modified date | Behavior and pricing | V |
| Runtime behavior | Not yet observed | Needs AUTH-002 sandbox tests |

Grade definitions are in [06 §4](06-provider-evaluation.md#4-evidence-rules).

## 1. Verified GHL capability and API coverage matrix

How to read the **API** column: **Full** = create, read, update and delete via API. **Read** = read-only. **None** = UI only.

| Capability | API | Snapshot | AIW use | Custom work needed |
| --- | --- | --- | --- | --- |
| Sub-accounts | Create (Agency token, **Founder plan**), read, update; delete is internal-only | n/a | One per tenant | Executor (S11) |
| Snapshots | List, share link, push status only. Applied **only** via `snapshotId` at sub-account creation | — | SNAP-001 applied at creation | UI runbook for pushes to existing tenants (§4) |
| Voice AI agents | **Full**: prompt, greeting, `voiceId`, `inboundNumber`/number pool, working hours, max call 180–900 s, post-call workflows and notifications | Yes (numbers excluded) | Front Desk | Compiler (built) |
| Voice AI actions | **Full**: transfer (to a number only), workflow trigger, SMS, appointment booking (coarse: days ahead, slots per day, gap), KB, in-call data extraction, custom webhook | Yes | Escalation, consent, extraction, booking | Compiler (built) |
| Voice AI call logs | Read: transcript, summary, extracted data, executed actions, `trialCall` | n/a | Evaluation, ROI, monitoring | Adapter to S12 (built) |
| Conversation AI | **Full**: modes off/suggestive/autopilot; channels SMS, email, FB, IG, WhatsApp, live chat; KB link; message limit 1–100; sleep rules; follow-up settings | Yes | Lead Response, Follow-Up (text) | Compiler (P2) |
| Knowledge bases | **Full** + crawler (≤ 4,000 URLs per KB; 15 KBs per location per the API) | Yes, if selected | Approved FAQs + site crawl | Compiler (built) |
| Custom values / fields | **Full** | Yes | Business config, entitlement gate | Compiler (built) |
| Tags, tasks, notes | **Full** | Tags yes | Ownership, consent markers | — |
| Contacts, conversations, messages | **Full**, including send message and inbound/outbound logging | No | Agents, reporting | — |
| Opportunities | **Full** for records; **pipelines read-only** | Pipelines yes | AIW Leads pipeline | Pipeline ships in SNAP-001 |
| Calendars, appointments | **Full**: calendars, groups, schedules, events, free slots, notifications | Yes | Appointment Mgmt | — |
| **Workflows** | **Read only** (`GET /workflows/`, v2 and v3) | Yes | All automation | **Built in the UI, shipped by snapshot** (S09) |
| Phone numbers | Search, purchase, list; **no forwarding/IVR API** | No | One LC number per tenant | Owner sets carrier forwarding; probe-verified |
| SaaS mode | Enable/pause/update subscription, rebilling (Agency, Founder plan) | n/a | Possible native trial → paid path (§6) | Verify in P1 |
| Webhooks | 58 event types (contacts, appointments, opportunities, inbound/outbound messages, tasks, notes…); **no Voice AI call event** | n/a | Sync | Use `callEndWorkflowIds` → workflow webhook |
| Custom menu links | Create/update (Agency) | n/a | Embed the AIW owner page inside GHL | Optional |
| Rate limits | 100 requests / 10 s and 200,000 / day per app per location | — | Executor pacing | Built into S20 |
| Auth | Marketplace OAuth: access token 1 day, refresh 1 year; agency → location token exchange; Private Integration Tokens on all plans | — | Provisioning service | Secret store |

## 2. Agency subscription and permission requirements

| Requirement | Finding | Source |
| --- | --- | --- |
| **Founder plan ($497/mo, formerly Agency Pro)** | Needed for: creating sub-accounts via API ("documented as requiring Founders plan access"), SaaS mode and rebilling with markup, and rebilling AI Employee usage | V: pricing/api-documentation, founder-plan, ai-employee-access-rebilling |
| Unlimited plan ($297) | Unlimited sub-accounts and at-cost rebilling, but only "Basic API Access": **cannot** create sub-accounts by API | V: pricing-guide, private-integrations |
| Marketplace app | Agency-installed OAuth app with scopes: `locations.write`, `oauth.write`, `snapshots.readonly`, `voice-ai-agents.*`, `voice-ai-agent-goals.*`, `voice-ai-dashboard.readonly`, `conversation-ai.*`, `locations/customValues.*`, `locations/customFields.*`, `calendars*`, `contacts.write`, `opportunities.*`, `conversations/message.write`, `phonenumbers.*`, `workflows.readonly` | V: api/coverage |
| Snapshot permissions | "Create Snapshots" and "Share/Import Snapshots" on the operating user | V: snapshots/overview |
| HIPAA | $297/mo agency add-on, enabled per sub-account and irreversible. **Not needed**; regulated health customers stay excluded (CR-ACQ-02) | V: agents/hipaa |
| Wallet | AI usage is charged to the agency first, then rebilled. Auto-recharge **cannot be disabled**; services halt if the wallet goes negative | V: pricing/wallet-auto-recharge, rebilling-wallets |

**Open (FD-023):** which plan Spotlight is on today. If it isn't Founder, the autonomous-provisioning objective requires the upgrade, which costs about $200/mo more than Unlimited. That is a purchase and needs your explicit authorization.

## 3. AI subscription and usage cost analysis

| Item (GHL pay-per-use) | Price | Grade |
| --- | --- | --- |
| Voice AI engine | $0.045/min (from 2026-05-20) | V |
| TTS: OpenAI / Cartesia; ElevenLabs Flash | $0.015/min; $0.035/min | V |
| Voice LLM (GPT-5 Mini; GPT-5) | $0.25; $1.25 per 1M tokens | V |
| Speech-to-speech (Gemini Live) | $0.10/min flat | V |
| LC Phone inbound / number | $0.01165/min (whole minutes, rounded up); $1.15/mo | V |
| Conversation AI (Claude Haiku 5.5 via GHL) | $0.11 / $0.55 per 1M input/output tokens | V |
| Knowledge base | Included, fair use | V |
| SMS | $0.00747/segment + carrier fee ($0.0035–0.0100) | V |
| A2P | $22.50 one-time (Low Volume Standard incl. Fast Track) + $1.50–10/mo; fees apply even if rejected | V |
| AI Employee Growth / Unlimited | $50 (100 Voice min) / $97 (fair use) per sub-account per month; usage **pauses** at the allowance by default | V |

**Model result** (`npm run economics`, [07](07-unit-economics.md) method; inputs graded in `tools/unit-economics.assumptions.json`):

| | Mini-class LLM | GPT-5-class LLM | AI Employee Unlimited |
| --- | --- | --- | --- |
| All-in voice cost per connected minute | ≈ $0.086 (E) | ≈ $0.106 (E) | ≈ $0.013 + $97 fixed |
| Customer minutes/month that keep cost ≤ $99.80 | **≈ 440** | **≈ 356** | **0** (never fits) |
| Trial cost (150 min / cap 250) | $31.55 / $40.15 ✓ | $34.55 / $45.15 ✓ | $118 ✗ |
| Implementation cost | ≈ $91 ✓ | ≈ $93 ✓ | ≈ $83 ✓ |

**Conclusions.** Use pay-per-use with a mini-class LLM by default, and upgrade the model only where S12 shows a measurable gain. Keep the ≈ 400-minute included allowance (CDR-002). The $97 Unlimited plan only pays off for a tenant above ≈ 1,000 min/month, and such a tenant breaks the $499 margin anyway: that is a pricing-tier question for you, not an engineering one. The Founder plan's $497/month amortizes to ≈ $10/tenant at 50 tenants and ≈ $25 at 20, which matters for margin until volume grows.

## 4. Snapshot portability and the master snapshot system

### 4.1 What travels (V: snapshots/*)

| Travels | Doesn't travel |
| --- | --- |
| Workflows, pipelines, calendars, custom fields/values, tags, forms, templates, Conversation AI bots, Voice AI agents (not their numbers), KBs (only if selected), Agent Studio agents, custom objects, dashboards | Phone numbers, integrations/OAuth/Stripe, domains, contacts and conversations, call history, users/team members (not documented, so treat as excluded), A2P registration |

**Applying a snapshot to an existing sub-account** is **UI only**. It is additive with an Override/Skip choice per conflict, overrides cannot be undone, and there is **no revert** of snapshot versions. A refresh that removes workflow steps **removes contacts waiting on those steps**.

### 4.2 Design that follows from these facts

| Snapshot | What it is | Delivery |
| --- | --- | --- |
| **SLM-AIW-SNAP-001**, trial + dormant workforce | Everything the API cannot create: all AIW workflows, the AIW Leads pipeline, custom fields/values, tags, the calendar shell, dashboard. Workforce assets are present but **gated** on the custom value `aiw_plan` ([manifest](../snapshots/SLM-AIW-SNAP-001/manifest.json)) | Automatic, at sub-account creation via API |
| **SLM-AIW-SNAP-002**, workforce update channel | Additive releases of workflow/template changes for **existing** tenants; never used for first-time expansion | UI selective push by runbook, only after a test-tenant pass |
| **SLM-AIW-SNAP-003**, industry library | **Not a snapshot at first.** Industry variants are profile defaults, KB packs and template parameters set via API. Create an industry snapshot only when an industry needs different workflows or pipelines | API |

**Workforce expansion therefore needs no snapshot load into a live account.** The executor:
1. sets `aiw_plan=workforce`, which wakes the gated workflows;
2. creates the Conversation AI bots (starting in `off`/`suggestive` mode);
3. adds booking and calendar configuration and Voice AI actions;
4. runs the S12 suite;
5. switches bots to auto-pilot.

The live receptionist, its number and all client data are untouched. This meets the directive's continuity requirement without depending on GHL's conflict-resolution UI.

**Release rule for snapshots (S21):**
1. Change assets only in the master build sub-account.
2. Update the manifest in the same PR.
3. Review the refresh's Add/Update/Remove labels.
4. Create a fresh test tenant via API, then run read-back and the S12 critical suite.
5. Only then push to live tenants, selectively and never with "proceed without conflict check".

## 5. Master receptionist reference architecture (AI Front Desk)

```
Caller ─► business line ──(owner's carrier: forward on no-answer/busy, ring < voicemail pickup)──► LC number (tenant sub-account)
                                                                                                   │
                                                              Voice AI agent "AIW Front Desk" (answer directly, or "Use as backup")
                                                              greeting = fixed AI disclosure (+ recording clause if on)
                                                              prompt   = template@version + business profile (compiled)
                                                              actions  ├─ AIW-KB Business Facts ─────────────► GHL Knowledge Base (approved FAQs, site crawl)
                                                                       ├─ AIW-ESC-S1 Emergency (fixed 911 text) ─► workflow: owner alert, all channels
                                                                       ├─ AIW-CONSENT Revoke ─────────────► workflow: DND + tag
                                                                       ├─ AIW-EXTRACT reason / address ───► contact custom fields
                                                                       ├─ AIW-ESC-S2 Transfer (optional) ──► owner's transfer number
                                                                       └─ AIW-BOOK Appointment (workforce) ► AIW Appointments calendar
                                                              call end ─► workflow AIW-FD Post-Call: opportunity in AIW Leads, owner email summary
                                                              missed   ─► AIW-FD Missed Call Fallback: voicemail + owner alert
                                                                          (customer missed-call text-back only after A2P approval)
AIW services (small): intake → profile → compile → validate → execute plan → read back → S12 eval → activation report
                      monitor: call logs + probe calls + wallet balance → alerts / runbook
```

**Already built and tested (Tier 0, no network):**
- `compile-receptionist.mjs` turns a business profile into an 18-operation plan, validated against GHL's published schemas.
- Safety checks: AI disclosure, fixed emergency text, no unapproved prices, E.164 transfer numbers, required snapshot workflows referenced, and the Tier 3 routing op not executable by default.
- `ghl-calllog-adapter.mjs` turns GHL call logs into the S12 scorer format.

**Gaps GHL doesn't cover** (V: agents/*), each with its mitigation:

| Gap | Mitigation |
| --- | --- |
| No published phone concurrency ceiling | Load test in P1, or ask GHL in writing |
| No automatic failover if Voice AI fails | Backup routing + voicemail + monitoring (S17) |
| After-hours behavior not specified | Explicit working-hours design + test |
| No inbound AI-disclosure feature | Disclosure lives in the greeting (done) |
| No recording/transcript retention controls | Export/delete jobs if needed (FD-013) |
| No cross-channel ROI view | Read API data into a small report (S15) |

## 6. Autonomous provisioning feasibility (the 12-step lifecycle)

How to read **Automation**: A = automatic; A+H = automatic with a human approval gate; H = human/UI; X = blocked until authorized.

| # | Step | Automation | How | Human time (est.) |
| --- | --- | --- | --- | --- |
| 1 | Client submits business info | A | AIW intake form (or GHL form / SaaS checkout, §6.1) | 0 |
| 2 | Collect and validate business intelligence | A+H | S01/S02 extraction → profile → owner confirms prices and policies | 5–10 min review |
| 3 | Provision eligible sub-account | A | `POST /locations/` with SNAP-001 (Founder plan) | 0 |
| 4 | Apply master snapshot | A | Same call (snapshotId) | 0 |
| 5 | Generate and populate configuration | A | Compiler plan: custom values, KB, Voice AI agent and actions | 0 |
| 6 | Evaluate behavior and integrations | A | Web Call tests are free and excluded from analytics; phone tests cost minutes; S12 scores call logs | 0–2 min on exceptions |
| 7 | Configure and verify routing | X → A+H | Tier 3: buy and assign the number via API; **owner** dials the carrier forwarding code; probe call verifies | 2–3 min guided |
| 8 | Activate trial receptionist | A+H | After the probe passes; first activation approved by staff | 1 min |
| 9 | Collect performance evidence | A | Call logs, dashboards, weekly summary emails (native) + S15 report | 0 |
| 10 | Client authorizes expansion | A | Explicit authorization + payment (§6.1) | 0 |
| 11 | Provision and verify the remaining four agents | A+H | Entitlement gate + Conversation AI bots + booking + S12; calendar team setup with the owner | 15–30 min |
| 12 | Continuous management | A+H | S14/S17 monitoring; snapshot update releases | per release |

**Feasibility verdict (Proposed):** the targets are reachable on paper, at about 10–15 human minutes per trial and 20–40 per full workforce, mostly owner-facing confirmation. Three things decide whether this holds:
1. The Founder plan.
2. Sandbox confirmation that GHL accepts the compiled payloads and that Web Call tests drive the needed evaluation.
3. Owners completing carrier forwarding unaided. Expect this to be the largest source of exceptions.

### 6.1 Trial and conversion: evaluate GHL-native first

The SaaS Configurator "provision[s] client sub-accounts, appl[ies] snapshots, and establish[es] plan access after successful SaaS checkout", with "trials, credits, add-ons, and usage-based billing" (V: pricing/saas-configurator-start). Under GHL-first, verify in P1 whether it can deliver:
- (a) a **no-card** or no-auto-charge trial;
- (b) a $495 one-time setup with a $499 recurring plan;
- (c) explicit authorization before any charge;
- (d) usage overage;
- (e) coexistence with the portal's Stripe account.

Build custom checkout (S16) **only** for whatever it cannot do. CR-BIL-01 (no automatic paid conversion) stays a hard requirement either way.

## 7. Skill library (revised to v0.2.0)

All 20 skills in the directive map onto 22 specs, each validated and dependency-checked by `npm run check`:

| Directive skill | Spec |
| --- | --- |
| GHL agency & sub-account architecture | **S19** (new) |
| GHL API engineering | **S20** (new): coverage tool, vendored specs, offline validator (built) |
| Snapshot development & lifecycle | **S21** (new): manifest schema + validator (built) |
| Voice AI engineering | S05: compiler (built) |
| Conversation AI engineering | **S22** (new) |
| Business intelligence extraction | S01 + S02 |
| Knowledge base engineering | S03 (GHL KB) |
| Prompt & conversational behavior | S04 + `templates/front-desk/0.1.0` |
| GHL workflow engineering | S09 (UI + snapshot; API read-only) |
| CRM & pipeline architecture | S07 |
| Calendar & appointment automation | S08 |
| LeadConnector telephony | S06 |
| Multi-agent orchestration | S10 (GHL tags, bot uniqueness, sleep rules) |
| Autonomous provisioning | S11 (executor, P1) |
| Automated conversational evaluation | S12: scorer + GHL adapter (built) |
| Security & compliance verification | S13 |
| Usage & cost optimization | S14: model (built) |
| ROI attribution & reporting | S15 |
| Automated trial conversion | S16 |
| Continuous operational monitoring | S17 |

**Reused, not rebuilt:** GHL's KB crawler, booking, dashboards and summary emails, Conversation AI handoff and sleep, spam detection, and SaaS provisioning (pending §6.1). The `claude-api`, `skill-creator`, `security-review` and Supabase skills are reused for development work.

**Removed from the plan by GHL-first:**
- a separate AIW database for CRM data;
- pgvector retrieval;
- a custom workflow engine;
- the custom action gateway;
- the Retell/Vapi spikes.

Their safety goals move to GHL configuration plus deterministic checks before release (ADR-011).

## 8. Revised roadmap, effort, and the shortest path to Spotlight's own workforce

### 8.1 Shortest reliable path: Spotlight as tenant #0

| Step | Work | Who | Effort (E) | Authorization |
| --- | --- | --- | --- | --- |
| 0 | Confirm agency plan; create Marketplace app (or Private Integration Token) with the §2 scopes; create master build sub-account "AIW \| MASTER \| SNAP-001" | Founder (+ engineering guidance) | 1–2 h | **AUTH-002** (Tier 2, no spend if already on Founder) |
| 1 | Build the SNAP-001 workflows, pipeline, fields and tags from the manifest in the master sub-account; create the snapshot | Engineering-led runbook in the GHL UI, Founder hands-on | 1–2 days | AUTH-002 |
| 2 | Executor (S11) for the compiled plan, with dry-run and read-back | Engineering | 2–3 days | AUTH-002 |
| 3 | Create sub-account "AIW \| Spotlight Marketing \| t0" from SNAP-001; compile Spotlight's profile; Web Call tests + S12 | Engineering + Founder answers the profile intake | 1 day | AUTH-002 |
| 4 | Buy one LC number for t0; phone tests between Spotlight-owned phones | Engineering | 0.5 day | **Tier 3** (≈ $1.15/mo + minutes) |
| 5 | Go live for Spotlight: forward (616) 345-5540 on no-answer to the t0 number, **or** assign the agent as "backup" on the existing LC number in Spotlight's production location | Founder | 15 min | **Tier 3, production change** |

**Total: about 1–1.5 weeks of engineering plus about 1 day of Founder time.** That gives Spotlight a working AI Front Desk built entirely from the same artifacts customers will use.

The two go-live options in step 5:

| | Option A: forward to t0 | Option B: backup agent in production location |
| --- | --- | --- |
| Risk | Isolated, lowest risk | Changes the production location |
| CRM | Splits contacts between two sub-accounts | Keeps one CRM |
| Recommendation | First (one week) | Then, with your explicit production authorization |

### 8.2 Programme roadmap

| Phase | Deliverable | Effort (E) | Gate |
| --- | --- | --- | --- |
| P1 (1–2 wks) | §8.1 steps 0–4; sandbox verification of payloads, Web Call evaluation, concurrency question to GHL, SaaS Configurator checks (§6.1) | 6–9 eng days | Payloads accepted; S12 critical suite passes on t0 |
| P2 (1 wk) | Spotlight live (step 5); monitoring S17 (call-log poll + probe + wallet alert); runbooks | 3–4 eng days | 7 days of live operation without critical incident |
| P3 (2–3 wks) | Self-service trial: intake + extraction (S01/S02), eligibility, owner confirmation, provisioning, forwarding guide + probe, trial caps, owner value report | 10–14 eng days | 10 synthetic trials end-to-end; median human time ≤ 15 min |
| P4 (1–2 wks) | Conversion (SaaS Configurator or custom S16), counsel-approved terms, separate Stripe account if custom | 5–8 eng days + counsel | Test-mode conversion with explicit authorization; no charge on expiry |
| P5 (3–4 wks) | Expansion: Lead Response (Conversation AI web chat → SMS after A2P), Appointment Mgmt, Follow-Up, Executive Intelligence (weekly report); conflict suite | 12–18 eng days (much of it UI workflow building) | G7 per agent on t0 + 3 pilot tenants |
| P6 | Limited launch, cost/margin reporting, snapshot update releases | ongoing | G6 |

**Estimate to a self-service trial: about 5–7 weeks. To the full five-agent workforce: about 9–12 weeks.** These are planning estimates (E). The 2026-11-30 plan estimated about 14 weeks to trial launch, and most of the saving comes from removing custom infrastructure.

### 8.3 Decisions needed (detail in [founder decisions](../registers/founder-decisions.md))

| Decision | Recommendation | Blocks |
| --- | --- | --- |
| FD-023: confirm or upgrade to the Founder plan | Confirm; upgrade only if needed | Autonomous provisioning |
| FD-015 (revised): activate AUTH-002 | GHL master and test sub-accounts, Marketplace app, ≤ $50 usage cap | P1 |
| FD-024: Tier 3 authorization for one t0 test number | Approve | P1 step 4 |
| FD-025: Spotlight go-live option | A first, then B | P2 |
| FD-026: SaaS Configurator vs custom billing | Decide after the §6.1 test | P4 |
| FD-016: counsel | Inbound AI disclosure wording and conversion terms | Before customer pilots |
