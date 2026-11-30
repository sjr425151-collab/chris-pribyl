# 07 — Preliminary Unit Economics and Cost-Validation Framework

> **Figures superseded (2026-11-30, DIR-002):** §2 shows the pre-GHL model. The current figures use V-grade GHL prices and are in [12 §3](12-ghl-first-direction.md#3-ai-subscription-and-usage-cost-analysis); regenerate with `npm run economics`. The framework in §1 and §4 still applies.

**Status:** Preliminary model, **Estimates (E) from unverified inputs (S/U)**. Nothing here is demonstrated performance. Model: `tools/unit-economics.mjs` + `tools/unit-economics.assumptions.json` (re-run: `node tools/unit-economics.mjs`; tests: `node --test tools/*.test.mjs`).

## 1. Cost model structure

| Bucket | Components |
| --- | --- |
| **Trial acquisition (one-time per activated trial)** | voice minutes, number rental, any registration fees, discovery LLM, simulation runs, platform share, human review minutes. Paid media is excluded (reported separately as CAC). |
| **Implementation (one-time)** | A2P brand/campaign registration, compile + eval LLM spend, voice-mode simulation, extra numbers, human minutes, card fee on $495 |
| **Monthly direct fulfillment** | voice minutes (customer + monitoring probes), voice platform fixed fees, numbers, A2P campaign fee, SMS, LLM for text agents and reports, platform share, support minutes, card fee on $499 |

Contribution margin = (monthly revenue − monthly direct cost) / monthly revenue.

## 2. Model output (2026-11-30 assumptions)

### Monthly direct cost per tenant ($499 plan)

| Stack | 150 min | 300 min | 500 min | 800 min | 1,200 min | 2,000 min | Max customer min within $99.80 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GHL Voice AI pay-per-use + LC Phone | $69.75 (86%) | $84.75 (83%) | $104.75 (79%) ✗ | $134.75 (73%) ✗ | $174.75 (65%) ✗ | $254.75 (49%) ✗ | **450** |
| GHL AI Employee Unlimited ($97) + LC Phone | $151.81 (70%) ✗ | $154.36 (69%) ✗ | $157.76 (68%) ✗ | $162.86 (67%) ✗ | $169.66 (66%) ✗ | $183.26 (63%) ✗ | **0** |
| Retell + Telnyx + small LLM | $67.05 (87%) | $79.80 (84%) | $96.80 (81%) | $122.30 (75%) ✗ | $156.30 (69%) ✗ | $224.30 (55%) ✗ | **535** |

Every cell includes ≈ $51.75 of non-voice cost: card fee $14.77, support (20 min) $13.33, A2P campaign $10, SMS (600 segments) $7.50, LLM text agents $3, platform $2, number $1.15.

### Trial cost per activated trial (target ≤ $50)

| Stack | Expected (150 min) | At cap (250 min) |
| --- | --- | --- |
| GHL pay-per-use | $32.15 | $42.15 |
| GHL Unlimited | $116.70 ✗ | $118.40 ✗ |
| Retell + Telnyx | $29.90 | $38.40 |

Assumes **no SMS/A2P in the trial** and 15 human minutes. Modeling SMS-in-trial (≈ $25 one-time A2P) pushes the cap-case over $50 on every stack.

### Implementation cost (target ≤ $200)

≈ $92–105 on all stacks, of which labor $40 (60 min @ $40/h, assumption) and card fee $14.66. **Within target with margin**, assuming the 60-minute labor target is met.

## 3. Findings

1. **F-ECO-1 — The 80% margin holds only with a usage allowance.** On a pay-per-minute stack, $99.80 covers roughly **450–535 customer minutes/month** (≈ 5–7 four-minute calls per business day). "Unlimited" at $499 would break the margin for busy tenants. → Recommend an included allowance (≈ 400 minutes, plus a fair-use SMS allowance) with transparent overage or upgrade tiers ([FD-006](../registers/founder-decisions.md), [CDR-002](../registers/commercial-decisions.md#cdr-002)).
2. **F-ECO-2 — GHL "AI Employee Unlimited" ($97/sub-account) does not fit** the $99.80 target, because non-voice costs already use about $52. It is only viable if the price drops, if it is negotiable at agency level, or if the margin target changes.
3. **F-ECO-3 — Fixed overheads matter more than LLM tokens.** Card fees (~$15) and support time (~$13) are about 28% of the cost budget. Support minutes per tenant-month must be measured from day one, and ACH/annual billing would cut fees (CDR-004).
4. **F-ECO-4 — SMS in the trial threatens the $50 trial target** and is gated by A2P registration timelines anyway. → Trial is voice-first; SMS only if the tenant's existing GHL/A2P registration can be used, or after paid conversion ([FD-004](../registers/founder-decisions.md)).
5. **F-ECO-5 — The labor rate dominates one-time costs.** The 15/60-minute labor targets are the most important lever for trial and implementation cost. The $40/h loaded rate is an assumption (FD-014).

## 4. Cost-validation framework

| Step | Phase | Method | Exit evidence |
| --- | --- | --- | --- |
| V1 Price verification | P1 | Capture provider pricing pages (URL, date, hash); written quotes where unpublished | All model inputs graded V or explicitly accepted as U by the Founder |
| V2 Unit measurement | P1 | Synthetic-call spike: measured $/min from provider usage exports, not list price | Measured $/min per candidate, n ≥ 50 calls |
| V3 Ledger completeness | P2 | Per-tenant cost ledger reconciled with provider invoices on synthetic tenants | ≥ 99% of invoice attributed |
| V4 Labor measurement | P4 | Queue timestamps for review/exception work on 20 synthetic trials | Median and p90 human minutes |
| V5 Pilot actuals | P5 | Real tenants for 30 days | p50/p90 cost per tenant-month; minutes per tenant distribution |
| V6 Margin gate | P6 | Monthly margin report per tenant and in aggregate | Aggregate ≥ 80%; p90 tenants flagged for overage/plan fit |

**Re-run rule:** every change to an assumption file is a commit with a reason; the output in §2 is regenerated, never hand-edited.

## 5. Sensitivities to track

Voice $/min (±30%), average minutes per tenant and the shape of the distribution, support minutes, card-fee mix, A2P fees, LLM model per route, and conversion rate (which spreads trial cost over paid tenants: at 30% conversion, CAC from trials ≈ trial cost / 0.3 ≈ $100–140 per paid tenant from fulfillment cost alone).
