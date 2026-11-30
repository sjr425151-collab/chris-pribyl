# 06 — Provider Research and Evaluation Methodology

> **Partly superseded (2026-11-30, DIR-002 GHL-first):** where this document conflicts with [12 — GHL-First Implementation Direction](12-ghl-first-direction.md), document 12 wins. Retained for its principles (authority model, ownership rules, evaluation, isolation) and for history.

**Status:** Methodology Proposed. Preliminary evidence collected 2026-11-30 is **not Verified** (see §4). No provider is selected. Raw research notes: [evidence/2026-11-30-provider-research.md](../evidence/2026-11-30-provider-research.md).

## 1. Principles

1. **Evaluate existing capabilities first.** Spotlight already operates GoHighLevel (CRM, LeadConnector phone, A2P), Stripe, Vercel, Supabase and Sentry. A new provider must beat the incumbent option on a measured criterion that matters, by enough to justify its integration and operating cost.
2. **Evidence-based, not popularity-based.** Every scored claim cites a provider-owned source (page capture with access date) or a measurement we ran.
3. **Total cost of ownership**, not list price: usage + fixed fees + concurrency add-ons + compliance add-ons + integration build + operations labor + exit cost.
4. **Portability is a criterion, not a goal in itself** (ADR-002).

## 2. Layers to evaluate

Conversational voice runtime · STT · TTS · telephony and routing · LLMs · knowledge retrieval · workflow execution · agent orchestration · CRM and calendar · multi-tenant storage · observability and evaluation · payments and subscriptions.

## 3. Method

### 3.1 Gates (must-pass; any fail eliminates)

| Gate | Requirement |
| --- | --- |
| G-API | Programmatic provisioning and configuration of per-tenant resources (no click-ops at scale) |
| G-ISO | Tenant data separable (sub-accounts, projects or scoped resources); deletion per tenant |
| G-DATA | Published data-processing terms; retention controls; US data handling; training-use opt-out |
| G-SEC | SOC 2 Type II (or equivalent) for any provider handling call audio/transcripts, **or** a Founder-accepted exception |
| G-COST | Pricing published or quotable in writing without an enterprise minimum above the P5 budget |
| G-FAIL | Documented failover/fallback path (e.g. carrier forwarding when the runtime is down) |

### 3.2 Weighted criteria (scored 1–5 with evidence)

| Criterion | Weight | Measured how |
| --- | --- | --- |
| Unit cost at target usage (TCO per tenant-month) | 25% | Cost model ([07](07-unit-economics.md)) with verified prices |
| Conversation quality | 15% | S12 L3/L4 suite on identical scenarios |
| Latency (voice turn p50/p95, time to first audio) | 15% | Synthetic call benchmark, ≥ 50 calls per candidate |
| Integration fit with GHL/Stripe/portal | 15% | Spike: booking, contact upsert, SMS hand-off |
| Reliability and operability | 10% | Status history, SLA terms, incident behavior in spike |
| Provisioning automation | 10% | Time and steps to provision a tenant via API |
| Data handling and compliance | 5% | Terms review; BAA availability (for future) |
| Portability / exit cost | 5% | Proprietary features we would depend on; export |

### 3.3 Spike protocol (P1, requires AUTH-002)

Synthetic business (fictional plumbing company) with a fixed WCS → compile for each candidate → 50 scripted synthetic calls from a Spotlight-owned test line → record latency, scenario pass rates, cost per minute from the provider's usage export → teardown. No real customer data, no outbound calls to third parties.

### 3.4 Decision record

Each selection becomes an ADR with: candidates, gate results, scores with evidence links, TCO at three usage levels (p50, p90, cap), risks, exit plan, and re-evaluation triggers.

## 4. Evidence rules

| Grade | Meaning | Usable for |
| --- | --- | --- |
| **V** Verified | Provider-owned page captured (URL + access date + hash) or our own measurement | Decisions |
| **S** Snippet | Provider-owned domain, but only seen through a search excerpt | Shortlisting, not decisions |
| **U** Unverified | Third-party source, conflicting sources, or background knowledge | Hypotheses only |
| **E** Estimate | Our arithmetic from the above | Modeling, labeled as such |

**AUTH-001 limitation (Finding):** this session's network policy blocked direct fetches of every provider domain, so **no price is grade V**. P1 must capture pages directly (OPEN-003).

## 5. Preliminary findings (grade S/U; for shortlisting only)

| Layer | Incumbent / candidates | Preliminary read |
| --- | --- | --- |
| Voice runtime | **GHL Voice AI** (incumbent ecosystem); Retell; Vapi; ElevenLabs Agents; Bland; Synthflow | GHL Voice AI: AI Employee Unlimited ~$97/sub-account/mo (S) or pay-per-use engine $0.045–0.06/min + TTS ~$0.015 + LLM tokens (S/U, sources conflict); built-in GHL calendar booking and transfer (S); **a public agent CRUD API exists** (`/voice-ai/agents`, S) — satisfies G-API pending verification. marketing-web evidence shows the GHL widget's Voice AI loads `api.retellai.com` (Finding: GHL Voice AI likely runs on Retell). Retell ~$0.055/min infra + LLM + telephony (U), HIPAA BAA and SOC 2 claimed (S). Vapi $0.05/min platform + pass-through components (S), HIPAA $2,000/mo (S). Synthflow moving upmarket (U) — weak fit for SMB economics. |
| Telephony | **LC Phone** (incumbent); Twilio; Telnyx | LC Phone number ~$1.15/mo, inbound $0.0117–0.02/min (S). Telnyx SIP inbound ~$0.0032/min (S). 10DLC carrier fees are similar across resellers (set by carriers/TCR). |
| STT / TTS | Deepgram, AssemblyAI, Cartesia, ElevenLabs | Relevant only if the runtime is assembled (Vapi-style). Deepgram Flux STT ~$0.0065/min (S); Aura-2 TTS ≈ $0.023/audio-min (E). |
| LLM | Anthropic Claude; OpenAI; Google | Claude Haiku 5.5 $0.10/$0.50 per MTok (≤100K prompt), Sonnet 5.5 $2/$10, Opus 5.5 $4/$20 (Anthropic SDK reference cached 2026-11-03; treat as S until captured). Cascaded voice with a small fast model for live turns; larger model for offline work (extraction, reports, grading). |
| Workflow | Supabase pgmq + pg_cron; Inngest; Vercel Workflow; Trigger.dev; Temporal | pgmq/pg_cron: $0 incremental, no durable step semantics. Inngest free 50K executions; Pro from $99 (S). Vercel Workflow usage-priced (S). Decision in ADR-006 after P2 prototype. |
| Retrieval | Supabase pgvector; turbopuffer; Pinecone | pgvector with tenant RLS: $0 incremental (S). Default choice; revisit only at scale. |
| Observability/evals | Sentry (in use for portal planning); Langfuse; Braintrust | Sentry AI monitoring on all plans (S); Langfuse Core $29/mo, self-hostable (S). |
| Storage / app | Supabase Pro $25 + compute; Vercel Pro $20 (S) | Platform base ≈ $45–60/mo before usage (E) — negligible per tenant at scale. |
| Payments | Stripe | Existing; **separate AIW Stripe account or strictly separated webhook/metadata scheme** required to avoid portal reconciliation conflicts ([10 §4](10-portal-and-infrastructure-integration.md#4-billing-and-stripe)). |

## 6. Preliminary recommendation (Proposed, to be confirmed by P1)

1. **Start P1 with two voice runtimes:** GHL Voice AI (lowest integration cost, native booking/CRM/SMS/rebilling, the incumbent) versus Retell + Telnyx/LC Phone (lower variable cost and more control, needs GHL API glue). Exclude Synthflow and Bland from P1 on SMB economics and pricing instability; keep Vapi as the fallback "assembled" option.
2. Keep **GHL as the per-tenant CRM/calendar/SMS boundary** (one sub-account per tenant), because Spotlight already operates it, it carries A2P registration per location, and it supports SaaS-mode rebilling (S).
3. Use Claude through the model gateway; choose model per route from S12 measurements, not by assumption.
4. Default to Supabase (pgvector, pgmq) for storage, retrieval and simple queues; evaluate a durable workflow engine in P2.

**Key uncertainty to resolve first (OPEN-004):** GHL Voice AI's real per-minute cost, concurrency, latency, data retention and API completeness. If the API cannot fully configure agents (voice selection is reported as UI-only, S), the "≤ 15 minutes human labor" target is at risk for that option.
