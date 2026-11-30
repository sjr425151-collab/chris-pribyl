#!/usr/bin/env node
// EverStaff itemized economic reconciliation (DIR-003 §5). Deterministic, offline. Every line carries
// a cost type (fixed / variable / one-time) and an evidence grade: V = GHL page captured, E = estimate built from V
// components, A = internal assumption. Output is a PLANNING MODEL, not a usage allowance (no allowance is set
// until internal deployment produces measured consumption, DIR-003 §5).
// Usage: node tools/economics-reconciliation.mjs > docs/14-economic-reconciliation.generated.md
import path from "node:path";
import { fileURLToPath } from "node:url";

export const C = {
  // Voice AI consumption (GHL, per connected minute)
  voice_engine: { v: 0.045, type: "variable/min", grade: "V", src: "pricing/ai-product-pricing (engine, from 2026-05-20)" },
  tts_default: { v: 0.015, type: "variable/min", grade: "V", src: "pricing/ai-product-pricing (OpenAI/Cartesia TTS)" },
  // LLM inference inside Voice AI
  llm_tokens_per_min: { v: 18000, type: "driver", grade: "A", src: "≈6 turns/min × ≈3k-token context (assumption; measure in t0)" },
  llm_price_per_mtok_mini: { v: 0.25, type: "rate", grade: "V", src: "pricing/ai-product-pricing (GPT-5 Mini)" },
  llm_price_per_mtok_gpt5: { v: 1.25, type: "rate", grade: "V", src: "pricing/ai-product-pricing (GPT-5)" },
  // Telephony
  lc_inbound: { v: 0.01165, type: "variable/min", grade: "V", src: "pricing/lc-phone-pricing (inbound $0.00765 + $0.004 client)" },
  rounding_uplift: { v: 0.12, type: "multiplier", grade: "A", src: "calls billed in whole minutes (V); 12% average uplift is an assumption" },
  number: { v: 1.15, type: "fixed/month", grade: "V", src: "pricing/lc-phone-pricing" },
  // Conversation AI (text agents, after expansion)
  cai_msgs: { v: 400, type: "driver", grade: "A", src: "bot messages per tenant-month (assumption)" },
  cai_tokens_in_per_msg: { v: 4000, type: "driver", grade: "A", src: "prompt + KB context per reply (assumption)" },
  cai_tokens_out_per_msg: { v: 150, type: "driver", grade: "A", src: "(assumption)" },
  cai_in_per_mtok: { v: 0.11, type: "rate", grade: "V", src: "pricing/ai-product-pricing (Claude Haiku 5.5 via GHL)" },
  cai_out_per_mtok: { v: 0.55, type: "rate", grade: "V", src: "pricing/ai-product-pricing" },
  // SMS
  sms_segment: { v: 0.00747, type: "variable/segment", grade: "V", src: "pricing/lc-phone-pricing" },
  sms_carrier_avg: { v: 0.0045, type: "variable/segment", grade: "E", src: "average of carrier table (V)" },
  sms_segments: { v: 600, type: "driver", grade: "A", src: "(assumption)" },
  // A2P
  a2p_one_time: { v: 22.5, type: "one-time", grade: "V", src: "pricing/a2p-fees (Low Volume Standard incl. Fast Track)" },
  a2p_monthly: { v: 10, type: "fixed/month", grade: "V", src: "pricing/a2p-fees (Standard; Low Volume Mixed $1.50; OPEN-018 conflict $10.50)" },
  // Agency subscription
  plan_starter: { v: 97, type: "fixed/month (agency)", grade: "V", src: "pricing/www-pricing" },
  plan_founder: { v: 497, type: "fixed/month (agency)", grade: "V", src: "pricing/founder-plan" },
  // External infrastructure (AIW services: executor job, monitor, small store)
  infra_monthly: { v: 45, type: "fixed/month (agency)", grade: "E", src: "Supabase Pro $25 + Vercel Pro $20 (S-grade, provider-research 2026-11-30); may be $0 on free tiers at low volume" },
  // Human support and maintenance
  support_min: { v: 20, type: "variable/tenant-month", grade: "A", src: "(assumption; measure)" },
  labor_rate_hr: { v: 40, type: "rate", grade: "A", src: "FD-014" },
  // Payment processing
  card_pct: { v: 0.029, type: "rate", grade: "U", src: "typical Stripe US card; confirm" },
  card_fixed: { v: 0.3, type: "rate", grade: "U", src: "" },
  // Trial
  trial_minutes: { v: 150, type: "driver", grade: "A", src: "" },
  trial_human_min: { v: 15, type: "driver", grade: "A", src: "target" },
  trial_test_min: { v: 20, type: "driver", grade: "A", src: "phone tests per trial (Web Call tests have no telephony)" },
  conversion: { v: 0.3, type: "driver", grade: "A", src: "target, unvalidated" },
  lifetime_months: { v: 12, type: "driver", grade: "A", src: "for amortizing acquisition cost (assumption)" },
  price: { v: 499, type: "revenue/month", grade: "A", src: "proposed" },
  probe_min: { v: 15, type: "driver", grade: "A", src: "monitoring probe minutes per tenant-month" },
};
const v = (k) => C[k].v;
const r = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function perMinute(llmRate = v("llm_price_per_mtok_mini")) {
  const llm = (v("llm_tokens_per_min") / 1e6) * llmRate;
  const base = v("voice_engine") + v("tts_default") + llm + v("lc_inbound");
  return { engine: v("voice_engine"), tts: v("tts_default"), llm, telephony: v("lc_inbound"), subtotal: base, uplift: base * v("rounding_uplift"), total: base * (1 + v("rounding_uplift")) };
}

/** Per-tenant monthly cost lines. agencyFixed = monthly agency plan + infra, spread over `tenants`. */
export function tenantMonth({ minutes, tenants, plan = "plan_founder", workforce = true, llmRate }) {
  const pm = perMinute(llmRate);
  const voiceMin = minutes + v("probe_min");
  const cai = workforce ? v("cai_msgs") * ((v("cai_tokens_in_per_msg") * v("cai_in_per_mtok") + v("cai_tokens_out_per_msg") * v("cai_out_per_mtok")) / 1e6) : 0;
  const lines = [
    ["Voice AI consumption (engine + TTS)", voiceMin * (pm.engine + pm.tts) * (1 + v("rounding_uplift")), "variable", "V×A"],
    ["Telephony (LC inbound minutes)", voiceMin * pm.telephony * (1 + v("rounding_uplift")), "variable", "V×A"],
    ["LLM inference (Voice AI)", voiceMin * pm.llm * (1 + v("rounding_uplift")), "variable", "E"],
    ["Conversation AI (text agents)", cai, "variable", "E"],
    ["SMS and messaging", workforce ? v("sms_segments") * (v("sms_segment") + v("sms_carrier_avg")) : 0, "variable", "V×A"],
    ["Telephone number", v("number"), "fixed", "V"],
    ["A2P recurring campaign fee", workforce ? v("a2p_monthly") : 0, "fixed", "V"],
    ["Agency subscription allocation", v(plan) / tenants, "fixed (shared)", "V÷A"],
    ["External infrastructure allocation", v("infra_monthly") / tenants, "fixed (shared)", "E÷A"],
    ["Human support and maintenance", (v("support_min") / 60) * v("labor_rate_hr"), "variable", "A"],
    ["Payment processing", v("price") * v("card_pct") + v("card_fixed"), "variable", "U"],
  ];
  const total = lines.reduce((s, l) => s + l[1], 0);
  return { lines, total, margin: (v("price") - total) / v("price") };
}

export function trialCost({ tenants, plan = "plan_founder" }) {
  const pm = perMinute();
  const lines = [
    ["Voice AI + telephony + LLM (trial calls)", (v("trial_minutes") + v("trial_test_min")) * pm.total, "variable", "E"],
    ["Telephone number (1 month)", v("number"), "fixed", "V"],
    ["A2P (voice-first trial: none)", 0, "—", "A"],
    ["Agency + infra allocation (1 month)", (v(plan) + v("infra_monthly")) / tenants, "fixed (shared)", "E"],
    ["Human review and exceptions", (v("trial_human_min") / 60) * v("labor_rate_hr"), "variable", "A"],
  ];
  const total = lines.reduce((s, l) => s + l[1], 0);
  return { lines, total, per_paid_customer: total / v("conversion"), per_paid_month_amortized: total / v("conversion") / v("lifetime_months") };
}

/** Largest whole minute count meeting the margin target; rest of the cost structure fixed. */
export function maxMinutes(opts, target = 0.8) {
  let m = 0;
  while (m < 20000 && tenantMonth({ ...opts, minutes: m + 1 }).margin >= target) m++;
  return m;
}

export function report() {
  const out = [];
  const pm = perMinute(), pm5 = perMinute(v("llm_price_per_mtok_gpt5"));
  out.push("<!-- generated by tools/economics-reconciliation.mjs; do not hand-edit -->", "# 14 — Itemized Economic Reconciliation (generated)", "",
    "**Status:** planning model. Grades: V = verified on a captured GHL page; E = estimate built from V components; A = assumption; U = unverified. **No customer usage allowance is set from this model** (DIR-003 §5). Allowances wait for measured t0 consumption.", "",
    "## 1. Reconciling the ≈ $0.086 per minute figure", "",
    "| Component | Per connected minute | Grade | Source |", "| --- | --- | --- | --- |",
    `| Voice AI engine | $${pm.engine.toFixed(5)} | V | ${C.voice_engine.src} |`,
    `| TTS (OpenAI/Cartesia) | $${pm.tts.toFixed(5)} | V | ${C.tts_default.src} |`,
    `| LLM: ${v("llm_tokens_per_min").toLocaleString()} tokens × $${v("llm_price_per_mtok_mini")}/M | $${pm.llm.toFixed(5)} | E (price V, token volume A) | ${C.llm_tokens_per_min.src} |`,
    `| LC Phone inbound | $${pm.telephony.toFixed(5)} | V | ${C.lc_inbound.src} |`,
    `| **Subtotal** | **$${pm.subtotal.toFixed(5)}** | | |`,
    `| Whole-minute rounding uplift (${v("rounding_uplift") * 100}%) | $${pm.uplift.toFixed(5)} | A | ${C.rounding_uplift.src} |`,
    `| **Total, mini-class LLM** | **$${pm.total.toFixed(4)}** | E | Reported as ≈ $0.086 |`,
    `| Total, GPT-5-class LLM | $${pm5.total.toFixed(4)} | E | Reported as ≈ $0.106 |`, "",
    "Caveats: the 12% uplift applies to all components, but only LC telephony is documented as billed in whole minutes. Engine/TTS granularity is undocumented, so the uplift may overstate them. The token volume per minute is the largest uncertainty, and t0 must measure it.", "");
  out.push("## 2. Reconciling the ≈ 440-minute threshold", "");
  const t = tenantMonth({ minutes: 0, tenants: 50 });
  const fixedish = t.lines.reduce((s, l) => s + l[1], 0);
  out.push("The earlier figure came from `tools/unit-economics.mjs` under these assumptions: $12 platform share, $10 A2P campaign, 600 SMS segments, $2 text AI, 20 support minutes and 15 probe minutes. At 0 customer minutes the non-voice costs, with the probe minutes costed as voice, total ≈ $61.74. That leaves $99.80 − $61.74 = $38.06 for voice, and $38.06 ÷ $0.086 ≈ 442 minutes.", "",
    `This reconciliation is more granular. Founder plan + infra at 50 tenants gives ≈ $${r(fixedish)} of cost at zero customer minutes, so the threshold becomes **${maxMinutes({ tenants: 50 })} minutes**. The difference is fully explained by the allocation lines in §3. The threshold is sensitive to fixed allocations at least as much as to the voice rate.`, "");
  out.push("## 3. Itemized monthly cost per tenant ($499 plan, full workforce, 300 customer minutes, Founder plan, 50 tenants)", "", "| Line | $/tenant-month | Cost type | Grade |", "| --- | --- | --- | --- |");
  const ex = tenantMonth({ minutes: 300, tenants: 50 });
  for (const [n, c, ty, g] of ex.lines) out.push(`| ${n} | ${c.toFixed(2)} | ${ty} | ${g} |`);
  out.push(`| **Total direct cost** | **${ex.total.toFixed(2)}** | | |`, `| **Contribution margin** | **${(ex.margin * 100).toFixed(1)}%** | | |`, "");
  const tr = trialCost({ tenants: 50 });
  out.push("## 4. Trial acquisition and servicing (per activated trial, 50-tenant allocation)", "", "| Line | $ | Cost type | Grade |", "| --- | --- | --- | --- |");
  for (const [n, c, ty, g] of tr.lines) out.push(`| ${n} | ${c.toFixed(2)} | ${ty} | ${g} |`);
  out.push(`| **Per activated trial** | **${tr.total.toFixed(2)}** | | |`, `| Per paid customer at ${v("conversion") * 100}% conversion | ${tr.per_paid_customer.toFixed(2)} | | A |`, `| Amortized over ${v("lifetime_months")} months | ${tr.per_paid_month_amortized.toFixed(2)}/month | | A |`, "",
    `One-time implementation items are separate from monthly cost: A2P registration $${v("a2p_one_time")} (V) plus implementation labor and card fee on $495 (see \`npm run economics\`).`, "");
  out.push("## 5. Margin by customer volume and usage (full workforce, mini-class LLM)", "", "Each cell shows contribution margin; ✗ = below 80%. Usage distributions mix light (150 min), typical (300 min) and heavy (800 min) tenants.", "");
  const dists = { "all light (150)": [[150, 1]], "all typical (300)": [[300, 1]], "mixed 50/35/15": [[150, 0.5], [300, 0.35], [800, 0.15]], "heavy-skewed 20/40/40": [[150, 0.2], [300, 0.4], [800, 0.4]], "all heavy (800)": [[800, 1]] };
  const vols = [[3, "plan_starter"], [10, "plan_founder"], [25, "plan_founder"], [50, "plan_founder"], [100, "plan_founder"]];
  out.push("| Distribution | " + vols.map(([n, p]) => `${n} tenants (${p === "plan_starter" ? "$97 Starter" : "$497 Founder"})`).join(" | ") + " |", "| --- | " + vols.map(() => "---").join(" | ") + " |");
  for (const [name, mix] of Object.entries(dists)) {
    const cells = vols.map(([n, plan]) => {
      const cost = mix.reduce((s, [m, w]) => s + w * tenantMonth({ minutes: m, tenants: n, plan }).total, 0);
      const mg = (v("price") - cost) / v("price");
      return `${(mg * 100).toFixed(1)}%${mg < 0.8 ? " ✗" : ""}`;
    });
    out.push(`| ${name} | ${cells.join(" | ")} |`);
  }
  out.push("", "The model is linear in minutes, so a mix's portfolio margin equals the margin at its mean usage: 50/35/15 averages exactly 300 minutes, which is why it matches the typical row. Individual heavy tenants still fall below target (bottom row). That is a pricing-tier question for the Founder once t0 data exists.", "", "The 3-tenant column uses the $97 Starter plan for illustration only. Starter cannot provision by API and is capped at 3 sub-accounts, one of which Spotlight already uses.", "");
  out.push("## 6. Minutes per tenant that keep an 80% margin", "", "| Tenants (Founder plan) | 10 | 25 | 50 | 100 |", "| --- | --- | --- | --- | --- |",
    `| Mini-class LLM | ${[10, 25, 50, 100].map((n) => maxMinutes({ tenants: n })).join(" | ")} |`,
    `| GPT-5-class LLM | ${[10, 25, 50, 100].map((n) => maxMinutes({ tenants: n, llmRate: v("llm_price_per_mtok_gpt5") })).join(" | ")} |`, "",
    "## 7. Fixed vs variable summary (300 min, 50 tenants)", "");
  const fixed = ex.lines.filter((l) => l[2].startsWith("fixed")).reduce((s, l) => s + l[1], 0);
  out.push(`- Fixed and shared: $${fixed.toFixed(2)}`, `- Variable: $${(ex.total - fixed).toFixed(2)}`,
    `- Verified-price share: every rate except card fees and infrastructure is V. All **volumes** (minutes, tokens, messages, support time) are assumptions until t0 measures them.`);
  return out.join("\n") + "\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) process.stdout.write(report());
