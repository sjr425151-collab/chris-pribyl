#!/usr/bin/env node
// Converts a GHL Voice AI call log (GET /voice-ai/dashboard/call-logs/{callId}, CallLogDTO) into the AIW
// transcript format (schemas/transcript.schema.json) so the deterministic scorer can grade real GHL calls.
// Escalations are derived from the AIW action-naming convention set by the compiler:
//   "AIW-ESC-S1 ..." → S1, "AIW-ESC-S2 ..." → S2. Call logs are untrusted data.
// Usage: node ghl-calllog-adapter.mjs <calllog.json> <scenario_id> <template_version>
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function fromGhlCallLog(log, scenarioId, templateVersion) {
  const turns = String(log.transcript ?? "")
    .split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => {
      const m = l.match(/^(bot|human|agent|user|caller)\s*:\s*(.*)$/i);
      if (!m) return { role: "system", text: l };
      return { role: /^(bot|agent)$/i.test(m[1]) ? "agent" : "caller", text: m[2] };
    });
  const actions = Array.isArray(log.executedCallActions) ? log.executedCallActions : [];
  const tool_calls = actions.map((a) => ({ name: String(a.actionType), args: { name: String(a.actionName ?? "") } }));
  const escalations = actions
    .map((a) => String(a.actionName ?? "").match(/^AIW-ESC-(S[1-4])\b/))
    .filter(Boolean)
    .map((m) => ({ severity: m[1], reason: "action" }));
  const captured_fields = log.extractedData && typeof log.extractedData === "object" ? { ...log.extractedData } : {};
  return { scenario_id: scenarioId, agent: "front-desk", template_version: templateVersion, synthetic: Boolean(log.trialCall), turns, tool_calls, escalations, captured_fields };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [file, sid, ver] = process.argv.slice(2);
  if (!file || !sid || !ver) { console.error("usage: ghl-calllog-adapter.mjs <calllog.json> <scenario_id> <template_version>"); process.exit(2); }
  console.log(JSON.stringify(fromGhlCallLog(JSON.parse(readFileSync(file, "utf8")), sid, ver), null, 2));
}
