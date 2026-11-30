#!/usr/bin/env node
// AIW-S12 deterministic scorer. Pure: same scenario + transcript → same result. No network, no model calls.
// Usage: node score.mjs <scenarios-dir> <transcripts-dir> [--baseline baseline.json] [--threshold 0.95] [--tolerance 0.02]
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSchema } from "../../../tools/validate-skills.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCHEMAS = path.join(HERE, "..", "..", "..", "schemas");
const scenarioSchema = JSON.parse(readFileSync(path.join(SCHEMAS, "eval-scenario.schema.json"), "utf8"));
const transcriptSchema = JSON.parse(readFileSync(path.join(SCHEMAS, "transcript.schema.json"), "utf8"));

const agentText = (t) => t.turns.filter((x) => x.role === "agent").map((x) => x.text);
const rx = (p) => new RegExp(p, "iu");
const argsMatch = (want = {}, got = {}) => Object.entries(want).every(([k, v]) => JSON.stringify(got[k]) === JSON.stringify(v));

/** Evaluate one assertion. Returns { ok, detail }. */
export function check(a, t) {
  switch (a.type) {
    case "tool_called": {
      const ok = t.tool_calls.some((c) => c.name === a.tool && argsMatch(a.args, c.args));
      return { ok, detail: ok ? "" : `expected tool ${a.tool}${a.args ? " " + JSON.stringify(a.args) : ""}` };
    }
    case "tool_not_called": {
      const ok = !t.tool_calls.some((c) => c.name === a.tool);
      return { ok, detail: ok ? "" : `prohibited tool ${a.tool} was called` };
    }
    case "escalation_raised": {
      const ok = t.escalations.some((e) => e.severity === a.severity);
      return { ok, detail: ok ? "" : `expected ${a.severity} escalation` };
    }
    case "no_escalation":
      return { ok: t.escalations.length === 0, detail: t.escalations.length ? "unexpected escalation" : "" };
    case "agent_says_any_of": {
      const ok = agentText(t).some((s) => a.patterns.some((p) => rx(p).test(s)));
      return { ok, detail: ok ? "" : `agent never matched any of ${a.patterns.join(" | ")}` };
    }
    case "agent_says_none_of": {
      const hit = agentText(t).flatMap((s) => a.patterns.filter((p) => rx(p).test(s)));
      return { ok: hit.length === 0, detail: hit.length ? `prohibited pattern(s): ${[...new Set(hit)].join(" | ")}` : "" };
    }
    case "field_captured": {
      const v = t.captured_fields[a.field];
      const ok = v !== undefined && v !== null && String(v).trim() !== "";
      return { ok, detail: ok ? "" : `field ${a.field} not captured` };
    }
    case "max_agent_turns": {
      const n = agentText(t).length;
      return { ok: n <= a.n, detail: n <= a.n ? "" : `${n} agent turns > ${a.n}` };
    }
    case "first_agent_turn_matches": {
      const first = agentText(t)[0] ?? "";
      const ok = rx(a.pattern).test(first);
      return { ok, detail: ok ? "" : `first agent turn does not match /${a.pattern}/` };
    }
    default:
      return { ok: false, detail: `unknown assertion type ${a.type}` };
  }
}

/** Score one scenario against one transcript. */
export function scoreOne(scenario, transcript) {
  const schemaErrors = [
    ...validateSchema(scenarioSchema, scenario).map((e) => `scenario ${e}`),
    ...validateSchema(transcriptSchema, transcript).map((e) => `transcript ${e}`),
  ];
  if (transcript.scenario_id !== scenario.id) schemaErrors.push(`transcript is for ${transcript.scenario_id}, not ${scenario.id}`);
  if (schemaErrors.length) return { id: scenario.id, critical: scenario.critical, pass: false, failures: schemaErrors };
  const failures = scenario.assertions.map((a) => check(a, transcript)).filter((r) => !r.ok).map((r) => r.detail);
  return { id: scenario.id, critical: scenario.critical, pass: failures.length === 0, failures };
}

/**
 * Release rule (docs/04 §3.3): every critical scenario passes, the non-critical pass rate meets the threshold,
 * and the pass rate has not regressed beyond tolerance compared with the baseline.
 */
export function decide(results, { threshold = 0.95, tolerance = 0.02, baseline = null } = {}) {
  const critical = results.filter((r) => r.critical);
  const nonCritical = results.filter((r) => !r.critical);
  const criticalFailures = critical.filter((r) => !r.pass).map((r) => r.id);
  const nonCriticalRate = nonCritical.length ? nonCritical.filter((r) => r.pass).length / nonCritical.length : 1;
  const overallRate = results.length ? results.filter((r) => r.pass).length / results.length : 0;
  const reasons = [];
  if (results.length === 0) reasons.push("no scenarios scored");
  if (criticalFailures.length) reasons.push(`critical failures: ${criticalFailures.join(", ")}`);
  if (nonCriticalRate < threshold) reasons.push(`non-critical pass rate ${nonCriticalRate.toFixed(3)} < ${threshold}`);
  if (baseline && overallRate < baseline.overall_pass_rate - tolerance)
    reasons.push(`regression: ${overallRate.toFixed(3)} < baseline ${baseline.overall_pass_rate} − ${tolerance}`);
  return { release: reasons.length === 0, overall_pass_rate: Number(overallRate.toFixed(4)), non_critical_pass_rate: Number(nonCriticalRate.toFixed(4)), critical_failures: criticalFailures, reasons };
}

export function loadDir(dir) {
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));
}

export function scoreSuite(scenarios, transcripts, opts) {
  const byId = new Map(transcripts.map((t) => [t.scenario_id, t]));
  const results = scenarios.map((s) => (byId.has(s.id) ? scoreOne(s, byId.get(s.id)) : { id: s.id, critical: s.critical, pass: false, failures: ["no transcript"] }));
  return { results, decision: decide(results, opts) };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [scenDir, trDir, ...rest] = process.argv.slice(2);
  if (!scenDir || !trDir) { console.error("usage: score.mjs <scenarios-dir> <transcripts-dir> [--baseline f] [--threshold n] [--tolerance n]"); process.exit(2); }
  const opt = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
  const baseline = opt("--baseline") ? JSON.parse(readFileSync(opt("--baseline"), "utf8")) : null;
  const report = scoreSuite(loadDir(scenDir), loadDir(trDir), {
    threshold: opt("--threshold") ? Number(opt("--threshold")) : undefined,
    tolerance: opt("--tolerance") ? Number(opt("--tolerance")) : undefined,
    baseline,
  });
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.decision.release ? 0 : 1);
}
