#!/usr/bin/env node
// EverStaff economic model v2 (DIR-004). Deterministic, offline.
// Three levels, never conflated:
//   1. Contribution margin (CM)  = revenue − costs that scale with each tenant (usage, per-tenant fees, support, payment fees).
//   2. Operating margin           = CM − shared fixed platform costs (GHL agency plan increment, AIW infrastructure).
//   3. Net profitability          = operating result − acquisition costs − overheads NOT modeled here (founder time,
//                                   sales/marketing staff, legal, insurance, taxes). This model never reports net profit.
// Grades: V verified (captured GHL page), E estimate from V components, A assumption, U unverified.
// Usage: node tools/economics-reconciliation.mjs > docs/14-economic-reconciliation.generated.md
import path from "node:path";
import { fileURLToPath } from "node:url";

export const C = {
  price: { v: 499, grade: "A", src: "proposed $499/month" },
  impl_fee: { v: 495, grade: "A", src: "proposed $495 one-time" },
  voice_engine: { v: 0.045, grade: "V", src: "pricing/ai-product-pricing" },
  tts: { v: 0.015, grade: "V", src: "pricing/ai-product-pricing (OpenAI/Cartesia)" },
  llm_tokens_per_min: { v: 18000, grade: "A", src: "≈6 turns/min × ≈3k-token context; measure in t0" },
  llm_per_mtok: { v: 0.25, grade: "V", src: "GPT-5 Mini via GHL" },
  llm_per_mtok_gpt5: { v: 1.25, grade: "V", src: "GPT-5 via GHL" },
  lc_inbound: { v: 0.01165, grade: "V", src: "pricing/lc-phone-pricing" },
  rounding_uplift: { v: 0.12, grade: "A", src: "whole-minute billing (V) → 12% average uplift (A)" },
  probe_min: { v: 15, grade: "A", src: "monitoring probe minutes per tenant-month" },
  number: { v: 1.15, grade: "V", src: "pricing/lc-phone-pricing" },
  a2p_monthly: { v: 10, grade: "V", src: "pricing/a2p-fees (Standard)" },
  a2p_one_time: { v: 22.5, grade: "V", src: "pricing/a2p-fees" },
  sms_segment: { v: 0.00747 + 0.0045, grade: "E", src: "$0.00747 (V) + avg carrier fee (V table)" },
  sms_segments: { v: 600, grade: "A", src: "" },
  cai_usd: { v: 400 * (4000 * 0.11 + 150 * 0.55) / 1e6, grade: "E", src: "400 msgs × (4k in @ $0.11/M + 150 out @ $0.55/M), Claude Haiku 5.5 via GHL (V price)" },
  support_min: { v: 20, grade: "A", src: "support + exception handling per tenant-month; measure" },
  labor_hr: { v: 40, grade: "A", src: "FD-014" },
  card_pct: { v: 0.029, grade: "U", src: "Stripe card; confirm" },
  card_fixed: { v: 0.3, grade: "U", src: "" },
  plan_increment: { v: 400, grade: "V", src: "Founder $497 − Starter $97 already paid by Spotlight" },
  infra: { v: 45, grade: "E", src: "Supabase Pro $25 + Vercel Pro $20 (S-grade); $0 possible on free tiers early" },
  trial_min: { v: 150, grade: "A", src: "customer minutes in a trial" },
  trial_test_min: { v: 20, grade: "A", src: "phone-test minutes per trial" },
  trial_human_min: { v: 15, grade: "A", src: "target review time" },
  impl_human_min: { v: 60, grade: "A", src: "target" },
  impl_sim_min: { v: 100, grade: "A", src: "" },
  impl_llm: { v: 5, grade: "E", src: "" },
};
const v = (k) => C[k].v;
const lab = (min) => (min / 60) * v("labor_hr");
const card = (amt) => amt * v("card_pct") + v("card_fixed");

export function perMinute(rate = v("llm_per_mtok")) {
  const llm = (v("llm_tokens_per_min") / 1e6) * rate;
  const subtotal = v("voice_engine") + v("tts") + llm + v("lc_inbound");
  return { engine: v("voice_engine"), tts: v("tts"), llm, telephony: v("lc_inbound"), subtotal, uplift: subtotal * v("rounding_uplift"), total: subtotal * (1 + v("rounding_uplift")) };
}

/** Per-tenant monthly costs that scale with each tenant (the contribution-margin cost base). */
export function directCosts({ minutes, supportMin = v("support_min"), llmRate, paymentPct = v("card_pct") }) {
  const pm = perMinute(llmRate), m = minutes + v("probe_min");
  const lines = [
    ["Voice AI consumption (engine + TTS)", m * (pm.engine + pm.tts) * (1 + v("rounding_uplift")), "variable", "V×A"],
    ["Telephony (LC inbound)", m * pm.telephony * (1 + v("rounding_uplift")), "variable", "V×A"],
    ["LLM inference (Voice AI)", m * pm.llm * (1 + v("rounding_uplift")), "variable", "E"],
    ["Conversation AI", v("cai_usd"), "variable", "E"],
    ["SMS and messaging", v("sms_segments") * v("sms_segment"), "variable", "E"],
    ["Telephone number", v("number"), "per-tenant fixed", "V"],
    ["A2P campaign (recurring)", v("a2p_monthly"), "per-tenant fixed", "V"],
    ["Support and exception handling", lab(supportMin), "variable (labor)", "A"],
    ["Payment processing", v("price") * paymentPct + v("card_fixed"), "variable", "U"],
  ];
  const total = lines.reduce((s, l) => s + l[1], 0);
  return { lines, total, cm: v("price") - total, cmPct: (v("price") - total) / v("price") };
}

export const sharedFixed = () => v("plan_increment") + v("infra");
export function operatingPct(minutes, tenants) { const d = directCosts({ minutes }); return (v("price") - d.total - sharedFixed() / tenants) / v("price"); }

export function trialCost() {
  const pm = perMinute();
  const usage = (v("trial_min") + v("trial_test_min") + v("probe_min")) * pm.total;
  return { usage, number: v("number"), labor: lab(v("trial_human_min")), total: usage + v("number") + lab(v("trial_human_min")) };
}
export function implementationNet() {
  const cost = v("a2p_one_time") + v("impl_llm") + v("impl_sim_min") * perMinute().total + lab(v("impl_human_min")) + card(v("impl_fee"));
  return { cost, net: v("impl_fee") - cost };
}

/** Acquisition per paid customer = (trial cost + marketing per trial) ÷ conversion − implementation contribution. */
export function acquisition({ conversion, marketingPerTrial, minutes = 300 }) {
  const t = trialCost().total, imp = implementationNet();
  const gross = (t + marketingPerTrial) / conversion;
  const net = gross - imp.net;
  const cm = directCosts({ minutes }).cm;
  return { unsuccessfulTrialsPerPaid: 1 / conversion - 1, gross, net, paybackMonths: net <= 0 ? 0 : net / cm };
}

/**
 * 24-month cash simulation, incremental to Spotlight's existing business.
 * Timing: trials started in month m convert at trial end (month m+1, when the $495 is paid and the implementation
 * cost is incurred). Recurring $499 billing starts the month after conversion (go-live, FD-007). Shared fixed costs
 * apply from month 1: Starter's 3 sub-accounts are all used (production, master, t0), so external trials need the
 * Founder plan (or the Unlimited bridge, FD-030) from the first external trial.
 */
export function cashSim({ trialsPerMonth, conversion, churn, marketingPerTrial, minutes = 300, months = 24, fixedFromMonth = 1 }) {
  const cm = directCosts({ minutes }).cm, t = trialCost().total, imp = implementationNet().net;
  let live = 0, pendingGoLive = 0, prevTrials = 0, cash = 0, low = 0, lowMonth = 0, opBreakeven = null, cumBreakeven = null;
  const rows = [];
  for (let mth = 1; mth <= months; mth++) {
    const trials = typeof trialsPerMonth === "function" ? trialsPerMonth(mth) : trialsPerMonth;
    const converting = prevTrials * conversion; // trials from last month reach day 30
    live = live * (1 - churn) + pendingGoLive; // last month's conversions go live and start billing
    const fixed = mth >= fixedFromMonth ? sharedFixed() : 0;
    const flow = live * cm + converting * imp - trials * (t + marketingPerTrial) - fixed;
    cash += flow;
    if (cash < low) { low = cash; lowMonth = mth; }
    if (opBreakeven === null && live * cm - fixed > 0) opBreakeven = mth;
    if (cumBreakeven === null && low < 0 && cash >= 0) cumBreakeven = mth;
    rows.push({ mth, trials, converting, live, flow, cash });
    pendingGoLive = converting;
    prevTrials = trials;
  }
  return { low, lowMonth, opBreakeven, cumBreakeven, end: cash, payingEnd: live, rows };
}

const $ = (n) => (n < 0 ? "−$" : "$") + Math.abs(n).toFixed(2);
const pct = (x) => `${(x * 100).toFixed(1)}%`;

export function report() {
  const o = [];
  const pm = perMinute(), pm5 = perMinute(v("llm_per_mtok_gpt5"));
  o.push("<!-- generated by tools/economics-reconciliation.mjs; do not hand-edit -->", "# 14 — EverStaff Economic Model (generated, v2)", "",
    "**Status:** planning model. **No customer usage allowance is set** (DIR-003/004); allowances wait for measured t0 consumption. Grades: V verified, E estimate from V components, A assumption, U unverified.", "",
    "## 0. Definitions (kept distinct)", "",
    "| Measure | Includes | Excludes |", "| --- | --- | --- |",
    "| **Contribution margin (CM)** | Revenue minus every cost that scales with each tenant: usage, number, A2P campaign, support and exception labor, payment processing | Shared platform costs; acquisition; overheads |",
    "| **Operating margin** | CM minus shared fixed platform costs: the GHL plan increment ($400 = Founder $497 − the Starter $97 Spotlight already pays) and AIW infrastructure (≈ $45) | Acquisition; overheads |",
    "| **Net profitability** | Not modeled. It would also deduct acquisition, founder and staff time, legal, insurance and taxes | — |", "",
    "## 1. Correction to the earlier \"10 tenants\" statement", "",
    "The DIR-003 report said the $497 subscription *alone* puts 10 paying customers below an 80% contribution margin. **That was wrong on two counts.**", "");
  const d0 = directCosts({ minutes: 0 });
  const alloc10 = (497 + v("infra")) / 10;
  o.push(`1. **Definition.** The agency plan is a shared fixed cost, so it belongs in operating margin, not contribution margin. CM at 300 minutes is **${pct(directCosts({ minutes: 300 }).cmPct)} at every tenant count**.`,
    `2. **Arithmetic.** In the old model at 10 tenants and 0 customer minutes, the full $497 plan plus infra was allocated (${$(alloc10)}/tenant), and the per-tenant direct costs were ≈ ${$(d0.total)}. The total of ${$(alloc10 + d0.total)} exceeds the $99.80 cost ceiling for 80%. The plan was about half of that, not the cause "alone". With only the **incremental** $400 + $45 allocated, operating margin at 10 tenants and 300 minutes is **${pct(operatingPct(300, 10))}**.`, "",
    "## 2. Per-minute reconciliation ($0.0853 ≈ $0.086)", "", "| Component | $/connected min | Grade |", "| --- | --- | --- |",
    `| Engine | ${pm.engine.toFixed(5)} | V |`, `| TTS | ${pm.tts.toFixed(5)} | V |`, `| LLM (${v("llm_tokens_per_min")} tokens × $${v("llm_per_mtok")}/M) | ${pm.llm.toFixed(5)} | price V, volume A |`, `| LC inbound | ${pm.telephony.toFixed(5)} | V |`,
    `| Subtotal | ${pm.subtotal.toFixed(5)} | |`, `| Rounding uplift 12% | ${pm.uplift.toFixed(5)} | A |`, `| **Total** | **${pm.total.toFixed(4)}** | E |`, `| Total with GPT-5-class LLM | ${pm5.total.toFixed(4)} | E |`, "");
  const d = directCosts({ minutes: 300 });
  o.push("## 3. Per-tenant direct costs and contribution margin (300 customer minutes)", "", "| Line | $/tenant-month | Type | Grade |", "| --- | --- | --- | --- |");
  for (const [n, c, t, g] of d.lines) o.push(`| ${n} | ${c.toFixed(2)} | ${t} | ${g} |`);
  o.push(`| **Direct cost** | **${d.total.toFixed(2)}** | | |`, `| **Contribution per tenant** | **${d.cm.toFixed(2)} (${pct(d.cmPct)})** | | |`, "");
  o.push("## 4. Contribution margin by usage and support load", "", "| Customer minutes → | 150 | 300 | 500 | 800 | 1200 |", "| --- | --- | --- | --- | --- | --- |");
  for (const sm of [10, 20, 40, 60]) o.push(`| ${sm} support min/month | ${[150, 300, 500, 800, 1200].map((m) => pct(directCosts({ minutes: m, supportMin: sm }).cmPct)).join(" | ")} |`);
  o.push("", "Payment-processing sensitivity at 300 minutes: card 2.9% + $0.30 (U) → " + pct(directCosts({ minutes: 300 }).cmPct) + "; ACH at ≈ 0.8% (U, capped fees ignored) → " + pct(directCosts({ minutes: 300, paymentPct: 0.008 }).cmPct) + ".", "");
  o.push("## 5. Operating margin by customer volume and usage distribution", "", "Shared fixed costs = $400 plan increment + $45 infra = $445/month, spread over paying tenants. Mixes are light 150 / typical 300 / heavy 800 minutes.", "");
  const mixes = { "all light": [[150, 1]], "all typical": [[300, 1]], "50/35/15 mix": [[150, 0.5], [300, 0.35], [800, 0.15]], "20/40/40 mix": [[150, 0.2], [300, 0.4], [800, 0.4]], "all heavy": [[800, 1]] };
  const vols = [5, 10, 25, 50, 100];
  o.push("| Mix | " + vols.map((n) => `${n} tenants`).join(" | ") + " |", "| --- | " + vols.map(() => "---").join(" | ") + " |");
  for (const [name, mix] of Object.entries(mixes)) o.push(`| ${name} | ${vols.map((n) => pct(mix.reduce((s, [m, w]) => s + w * operatingPct(m, n), 0))).join(" | ")} |`);
  o.push("", "Because the model is linear, a mix's portfolio figure equals the figure at its mean usage. Individual tenants still vary: heavy tenants at 800 minutes have CM " + pct(directCosts({ minutes: 800 }).cmPct) + ".", "");
  const t = trialCost(), imp = implementationNet();
  o.push("## 6. Trials, conversion and acquisition", "", `Per trial (successful or not): usage ${$(t.usage)}, number ${$(t.number)}, review labor ${$(t.labor)} = **${$(t.total)}**. An **unsuccessful trial costs the full ${$(t.total)}** and returns nothing. Implementation: fee $495 − cost ${$(imp.cost)} = **${$(imp.net)} contribution** per conversion, which offsets acquisition.`, "",
    "Net acquisition cost per paid customer = (trial cost + marketing per trial) ÷ conversion − implementation contribution. Payback = net acquisition ÷ monthly contribution (300 min).", "",
    "| Conversion | Unsuccessful trials per paid | Marketing $0/trial: net CAC (payback) | $25/trial | $75/trial | $150/trial |", "| --- | --- | --- | --- | --- | --- |");
  for (const c of [0.1, 0.2, 0.3, 0.4, 0.5]) {
    const cell = (mk) => { const a = acquisition({ conversion: c, marketingPerTrial: mk }); return `${$(a.net)} (${a.paybackMonths === 0 ? "immediate" : a.paybackMonths.toFixed(1) + " mo"})`; };
    o.push(`| ${pct(c)} | ${acquisition({ conversion: c, marketingPerTrial: 0 }).unsuccessfulTrialsPerPaid.toFixed(1)} | ${cell(0)} | ${cell(25)} | ${cell(75)} | ${cell(150)} |`);
  }
  o.push("", "A negative net CAC means the implementation fee more than covers the trials needed per conversion. Marketing spend per trial is an **assumption you set**; it is not measured.", "");
  o.push("## 7. Cash requirement before recurring profitability (24 months, incremental to Spotlight's existing costs)", "",
    "Assumptions (A): Founder plan increment ($400) + infra ($45) from month 1 of external trials (Starter has no free sub-account); trials convert at day 30 (next month); billing starts at go-live (the month after); 300 minutes per tenant; monthly churn as shown.", "",
    "| Scenario | Trials/mo | Conv. | Churn | Mktg/trial | Max cash need (month) | Monthly operating break-even | Cumulative break-even | Paying tenants at m24 | Cash at m24 |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  const sc = { Conservative: { trialsPerMonth: 5, conversion: 0.2, churn: 0.04, marketingPerTrial: 75 }, Base: { trialsPerMonth: 10, conversion: 0.3, churn: 0.03, marketingPerTrial: 25 }, Aggressive: { trialsPerMonth: 20, conversion: 0.4, churn: 0.02, marketingPerTrial: 25 }, "Low conversion": { trialsPerMonth: 10, conversion: 0.1, churn: 0.05, marketingPerTrial: 75 } };
  for (const [n, p] of Object.entries(sc)) {
    const r = cashSim(p);
    o.push(`| ${n} | ${p.trialsPerMonth} | ${pct(p.conversion)} | ${pct(p.churn)} | $${p.marketingPerTrial} | ${$(r.low)} (m${r.lowMonth || "—"}) | ${r.opBreakeven ? "m" + r.opBreakeven : "not in 24 mo"} | ${r.cumBreakeven ? "m" + r.cumBreakeven : r.low === 0 ? "never negative" : "not in 24 mo"} | ${r.payingEnd.toFixed(1)} | ${$(r.end)} |`);
  }
  o.push("", "Excluded from cash (net-profitability items): founder and staff time beyond the modeled support and review minutes, legal and counsel, insurance, taxes, and any engineering contractor cost.", "",
    "## 8. What would change these conclusions most", "", "1. Token volume per voice minute (A): ±50% moves the voice cost by about ±$0.003/min, which is small.", "2. Support and exception minutes (A): 20 → 60 min costs 5.3 margin points.", "3. Conversion and marketing spend per trial (A): these dominate acquisition and cash.", "4. Payment method mix (U): card vs ACH is worth about 2 margin points.", "5. Heavy tenants: above ≈ 1,000 minutes, CM falls toward 75%. That is a pricing-tier decision once data exists.");
  return o.join("\n") + "\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) process.stdout.write(report());
