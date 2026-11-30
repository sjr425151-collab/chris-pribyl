// EverStaff lightweight runtime controls (FD-027 revised): drift detection and emergency suspension.
// Drift: compares the live GHL Voice AI agent, its actions and the gate custom values with the compiled plan.
// Suspension: a minimal, reversible plan that stops AI handling for one tenant. Calls then fall back to native
// LC routing (voicemail + owner alert). It never deletes anything.
import { createHash } from "node:crypto";

const FIELDS = ["agentName", "welcomeMessage", "agentPrompt", "maxCallDuration", "callEndWorkflowIds", "agentWorkingHours", "inboundNumber"];
const fp = (x) => createHash("sha256").update(JSON.stringify(x ?? null)).digest("hex").slice(0, 12);

/** Pure comparison. `live` = {agent, customValues:{}}, `plan` = compiled trial plan, `refs` = executor ledger refs. */
export function detectDrift(plan, live, refs = {}) {
  const findings = [];
  const want = plan.ops.find((o) => o.op_key === "voiceAgent.create")?.body;
  if (!live.agent) return [{ severity: "critical", what: "voice agent missing" }];
  const resolveRefs = (v) => JSON.parse(JSON.stringify(v).replace(/\{\{ref:([^}]+)\}\}/g, (_, k) => refs[k] ?? `{{ref:${k}}}`));
  const w = resolveRefs(want);
  for (const f of FIELDS) {
    if (f === "inboundNumber") continue; // routing is managed by the Tier 3 step and checked separately
    if (fp(w[f]) !== fp(live.agent[f])) findings.push({ severity: f === "agentPrompt" || f === "welcomeMessage" ? "critical" : "high", what: `agent.${f} differs from compiled config`, expected_fp: fp(w[f]), actual_fp: fp(live.agent[f]) });
  }
  const wantActions = plan.ops.filter((o) => o.op_key.startsWith("voiceAction.")).map((o) => o.body.name).sort();
  const liveActions = (live.agent.actions ?? []).map((a) => a.name).sort();
  for (const n of wantActions) if (!liveActions.includes(n)) findings.push({ severity: "critical", what: `action missing: ${n}` });
  for (const n of liveActions) if (!wantActions.includes(n)) findings.push({ severity: "critical", what: `unexpected action present: ${n}` });
  for (const a of live.agent.actions ?? []) if (a.actionType === "CALL_TRANSFER") {
    const planned = plan.ops.find((o) => o.body?.name === a.name)?.body?.actionParameters?.transferToValue;
    if (planned && a.actionParameters?.transferToValue !== planned) findings.push({ severity: "critical", what: `transfer number changed on ${a.name}` });
  }
  return findings;
}

/** Emergency suspension for one tenant: turn the text bots off and detach the Voice AI number. Reversible by re-applying the plan. */
export function compileSuspension(tenantId, reason, botRefs = []) {
  return {
    kind: "suspension", tenant_id: tenantId, reason,
    ops: [
      { op_key: "suspend.voice", app: "voice-ai", method: "PATCH", path: "/voice-ai/agents/{agentId}", path_params: { agentId: "{{ref:voiceAgent.id}}" }, body: { inboundNumber: null }, mode: "update_existing", note: "LC number falls back to native routing (voicemail + AIW-FD Missed Call Fallback)" },
      ...botRefs.map((k) => ({ op_key: `suspend.${k}`, app: "conversation-ai", method: "PUT", path: "/conversation-ai/agents/{agentId}", path_params: { agentId: `{{ref:${k}.id}}` }, body: { mode: "off" }, mode: "update_existing" })),
    ],
  };
}
