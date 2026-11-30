// EverStaff sandbox expenditure meter (AUTH-002).
// GHL exposes NO API for its own usage charges (only Marketplace-app wallet charges), so this meter is a
// CONSERVATIVE local estimate: every cost-bearing step is pre-authorized against the stop threshold, and
// call usage is costed from call logs at rounded-up minutes and premium rates. The Founder's wallet check
// at each checkpoint is the authoritative figure; when it is higher than the estimate, it replaces it.
import { readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";

export const DEFAULT_BUDGET = {
  cap_usd: 50, // authorized maximum; INCLUDES the test phone number
  alert_usd: 25, // notify the Founder
  stop_usd: 35, // hard stop: no further cost-bearing operation is authorized
  rates: { // V-grade GHL prices (evidence/ghl/pricing), chosen at the conservative end
    voice_engine_per_min: 0.045,
    tts_per_min: 0.035, // ElevenLabs Flash rate, above the $0.015 default, to stay conservative
    llm_per_min: 0.0225, // GPT-5-class estimate (E)
    lc_inbound_per_min: 0.02, // forwarded-inbound rate, above the direct $0.01165
    number_monthly: 1.15,
    sms_segment: 0.017,
  },
};

export class Meter {
  constructor(file, budget = DEFAULT_BUDGET) {
    this.file = file;
    this.budget = budget;
    this.state = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { entries: [], founder_wallet_readings: [] };
  }
  save() { const tmp = `${this.file}.tmp`; writeFileSync(tmp, JSON.stringify(this.state, null, 2)); renameSync(tmp, this.file); }
  estimatedSpend() { return this.state.entries.reduce((s, e) => s + e.usd, 0); }
  /** Effective spend = max(local estimate, latest Founder wallet reading). */
  spend() {
    const r = this.state.founder_wallet_readings.at(-1);
    return Math.max(this.estimatedSpend(), r ? r.spent_usd : 0);
  }
  status() {
    const s = this.spend();
    return { spend_usd: Math.round(s * 100) / 100, alert: s >= this.budget.alert_usd, stopped: s >= this.budget.stop_usd, headroom_to_stop_usd: Math.round((this.budget.stop_usd - s) * 100) / 100 };
  }
  callCost(seconds) {
    const r = this.budget.rates, min = Math.ceil(Math.max(seconds, 1) / 60);
    return min * (r.voice_engine_per_min + r.tts_per_min + r.llm_per_min + r.lc_inbound_per_min);
  }
  /** Pre-authorize a cost-bearing step. Returns {ok, reason}. Never authorizes past the stop threshold. */
  authorize(kind, usd) {
    const projected = this.spend() + usd;
    if (this.status().stopped) return { ok: false, reason: `stopped: spend ${this.spend().toFixed(2)} ≥ stop ${this.budget.stop_usd}` };
    if (projected > this.budget.stop_usd) return { ok: false, reason: `${kind} would raise spend to ${projected.toFixed(2)} > stop ${this.budget.stop_usd}` };
    return { ok: true, reason: "" };
  }
  record(kind, usd, ref) { this.state.entries.push({ kind, usd: Math.round(usd * 10000) / 10000, ref, at: new Date().toISOString() }); this.save(); return this.status(); }
  /** Cost every call log once (by id); returns status. */
  recordCallLogs(logs) {
    const seen = new Set(this.state.entries.filter((e) => e.kind === "call").map((e) => e.ref));
    for (const l of logs) if (!seen.has(l.id) && seen.add(l.id)) this.state.entries.push({ kind: "call", usd: Math.round(this.callCost(l.duration ?? 0) * 10000) / 10000, ref: l.id, at: new Date().toISOString() });
    this.save();
    return this.status();
  }
  recordFounderWalletReading(spent_usd, note) { this.state.founder_wallet_readings.push({ spent_usd, note, at: new Date().toISOString() }); this.save(); return this.status(); }
}
