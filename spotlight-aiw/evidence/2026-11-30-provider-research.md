# Evidence — Provider research notes, 2026-11-30 (AUTH-001)

**Collection method:** two research agents, web search only. **Direct page fetches of provider domains failed** (session network allowlist), so nothing here is grade V. Grades per [06 §4](../docs/06-provider-evaluation.md#4-evidence-rules): **S** = provider-owned domain seen via search excerpt; **U** = third-party, conflicting or background knowledge; **E** = our arithmetic. Re-verify everything in P1 before any decision.

## A. GoHighLevel / LeadConnector

| Item | Figure | Grade | Source |
| --- | --- | --- | --- |
| AI Employee Unlimited | $97 / sub-account / mo (AI portion only; phone/SMS extra) | S | help.gohighlevel.com/support/solutions/articles/155000006652 |
| AI Employee Growth | $50 / sub-account / mo | U | third-party |
| Voice AI pay-per-use engine | $0.045/min (third-party, since 2026-05-20) **or** $0.06/min (older help text) | S/U conflicting | same + third-party |
| Voice AI TTS | OpenAI/Cartesia $0.015/min; ElevenLabs v2.5 $0.035; v3 $0.17 | U | same |
| Voice AI LLM | token-priced; no per-minute figure found | S | same |
| LC Phone local number | ~$1.15/mo | S | help.gohighlevel.com/.../48001223556 |
| LC Phone inbound (app/web) / forwarded | $0.01165 / $0.02 per min | S | same (modified Aug 2025) |
| LC Phone outbound | $0.0202/min list | S (conflicting discount) | same |
| Recording / transcription | $0.0025 / $0.024 per min | S | same |
| SMS | ~$0.00747/segment + carrier fees | U | third-party |
| A2P 10DLC (pass-through) | brand ~$4.41 one-time; vetting ~$16.54; campaign $1.50–10/mo | U (conflicting) | GHL help desk mirror |
| Rebilling | at cost on $297/$497 plans; markup only on $497 SaaS Pro; fixed-rate rebilling for AI products | S | help.gohighlevel.com/.../155000008422, .../155000001156 |
| Voice AI public API | `POST services.leadconnectorhq.com/voice-ai/agents` (scope `voice-ai-agents.write`), list/get/patch/delete + actions | S | marketplace.gohighlevel.com/docs/ghl/voice-ai/create-agent.md |
| Voice AI custom actions | mid-call POST webhooks; calendar booking action; call transfer | S | help center 155000005461, 155000005293 |
| Limits | voice selection reported UI-only; KB management via API "planned"; no published latency/concurrency/HIPAA terms found | S/U | help center |
| Related Finding | GHL widget code lists `api.retellai.com` for Voice AI | Finding | spotlight-marketing-web technical/04 §2.1 |

## B. Voice platforms

| Provider | Figure | Grade |
| --- | --- | --- |
| Retell | infra $0.055/min; LLM $0.003–0.08/min; telephony $0.015/min, number $2/mo; 20 concurrent free, +$8/line; KB +$0.005/min | U |
| Retell compliance | HIPAA (self-serve BAA), SOC 2 Type I & II claimed | S (docs.retellai.com/general/compliance) |
| Vapi | platform $0.05/min + STT/LLM/TTS/telephony; 10 concurrent incl., +$10/line; HIPAA $2,000/mo | S |
| Bland | $0/$299/$499 per mo tiers; $0.14/$0.12/$0.11 per connected min; telephony separate; repriced Dec 2025 | S |
| Synthflow | PAYG $0.15–0.24/min; reports of moving to enterprise-only (~$30k/yr) | S/U |
| ElevenLabs Agents | ~$0.08/min; LLM pass-through; BYO Twilio/SIP; concurrency caps conflict | S/U |

## C. Telephony

| Provider | Figure | Grade |
| --- | --- | --- |
| Twilio | number $1.15/mo; outbound local $0.014/min; inbound ~$0.0085/min; 10DLC brand $4.50 (sole prop) / $46 (standard), vetting $15, campaign $2–10/mo (changed 2025-08-01) | S/U |
| Telnyx | number from $1.00/mo; SIP inbound $0.0032/min, outbound $0.005/min (+$0.002 Voice API) | S |

## D. Speech, LLM, workflow, retrieval, observability, platform

| Item | Figure | Grade |
| --- | --- | --- |
| Deepgram Flux STT | $0.0065/min PAYG | S |
| Deepgram Aura-2 TTS | $0.030 / 1k chars (≈ $0.023/audio-min) | S / E |
| Deepgram Voice Agent bundle | $0.075/min PAYG | S |
| AssemblyAI Universal-Streaming | $0.15/hr (bills idle) | S |
| ElevenLabs Flash TTS | ~$0.05 / 1k chars (pages conflict) | U |
| Cartesia Sonic | credit-based; Pro overage $65/1M credits (≈ $0.05/audio-min) | S / E |
| Claude Haiku 5.5 / Sonnet 5.5 / Opus 5.5 | $0.10/$0.50; $2/$10; $4/$20 per MTok (Haiku ≤100K-token prompts) | S (SDK reference cached 2026-11-03; one Anthropic page excerpt conflicted for Haiku) |
| OpenAI gpt-realtime-2.1-mini (audio) | $10 / $20 per MTok | S |
| Gemini Flash (Live, native audio) | audio in $3 / out $12 per MTok | S |
| Inngest | free 50K executions; Pro from $99/mo | S |
| Vercel Workflow | $0.02 / 1K events | S |
| Trigger.dev | $0 / $10 / $50 tiers | S |
| Temporal Cloud | pages conflict | U |
| Supabase pgvector, pgmq, pg_cron | $0 incremental | S |
| turbopuffer / Pinecone | $16 min / $0–50 min | S |
| Langfuse / Braintrust / Sentry | $0–29 / $0–249 / $0–26 per mo entry | S |
| Supabase Pro / Vercel Pro | $25 + compute / $20 per mo | S |

## E. Estimates (E) — blended inbound cost per call minute

| Stack | Estimate | Notes |
| --- | --- | --- |
| GHL Voice AI pay-per-use + LC Phone | ≈ $0.08–0.115/min | standard voices; premium voices much higher |
| GHL Voice AI Unlimited ($97) + LC Phone | ≈ $0.21/min @500 min, $0.08 @1,500, $0.05 @3,000 | break-even vs PAYG ≈ 1,000–1,600 min/mo |
| Retell + Telnyx/Twilio + small LLM | ≈ $0.07–0.10/min | plus numbers, concurrency |
| Vapi assembled | ≈ $0.09–0.17/min | most fragmented bill |
