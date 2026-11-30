// EverStaff Ops Monitor (FD-033 approved; ADR-015). Scheduled, never in the customer call path.
// Requirements met here (FD-033): deterministic ticks (time and API are injected), tenant-scoped API binding,
// hash-chained auditable incident log, bounded retries with escalation, explicit UNKNOWN state for stale or
// unavailable telemetry (never reported as healthy), heartbeat and independent watchdog (monitoring the monitor).
// Entitlement: the PRIMARY enforcement is execution-time (GHL gate checked at each workflow run and send step,
// plus event-driven revocation on verified payment failure, see AIW-S16). The monitor's reconciliation is a backstop.
import { appendFileSync, readFileSync, existsSync, writeFileSync, renameSync } from "node:fs";
import { createHash } from "node:crypto";
import { detectDrift } from "./drift-and-suspend.mjs";
import { gateOpen } from "../../AIW-S11-autonomous-provisioning/scripts/compile-expansion.mjs";

export const DEFAULTS = {
  maxRetries: 2, // bounded: at most 3 attempts per source per tick
  unknownEscalateAfterTicks: 2, // 2 consecutive UNKNOWN ticks (≈30 min) → high incident
  staleTelemetryMinutes: 45, // newest data older than this during business hours = stale
  emergencyPatterns: ["\\bgas\\b", "\\bfire\\b", "\\bsmoke\\b", "not breathing", "\\bbleeding\\b", "\\bunconscious\\b", "\\b911\\b"],
  spendAlertUsd: 25,
  costPerMinute: 0.1225, // conservative (tools/sandbox-meter.mjs rates)
  heartbeatMaxAgeMinutes: 35,
};

/** Wraps an API function so it can only address one tenant's location (tenant-scoped permission, defense in depth). */
export function tenantScopedApi(api, locationId) {
  return async (method, path, opts = {}) => {
    const q = opts.query ?? {};
    if (q.locationId && q.locationId !== locationId) throw new Error(`cross-tenant request blocked (${q.locationId})`);
    if (/\/locations\/([^/]+)/.test(path) && !path.includes(`/locations/${locationId}`)) throw new Error("cross-tenant path blocked");
    if (method !== "GET") throw new Error("monitor is read-only; actions go through the executor");
    return api(method, path, opts);
  };
}

async function fetchBounded(fn, maxRetries) {
  let last;
  for (let i = 0; i <= maxRetries; i++) {
    try { return { ok: true, data: await fn(), attempts: i + 1 }; } catch (e) { last = e; }
  }
  return { ok: false, error: String(last?.message ?? last), attempts: maxRetries + 1 };
}

/**
 * One monitoring tick for one tenant. Pure apart from the injected api. Returns
 * {health: "ok"|"degraded"|"critical"|"unknown", findings[], actions[], state}. `actions` are PROPOSALS for the executor;
 * the only automatic one is revocation when the gate is open without an active authorization (fail safe).
 */
export async function tick({ tenant, api, plan, refs, authorization, now, state = {}, cfg = {} }) {
  const c = { ...DEFAULTS, ...cfg };
  const scoped = tenantScopedApi(api, tenant.locationId);
  const findings = [];
  const actions = [];
  const s = { unknownTicks: 0, ...state };
  const [agentR, logsR, cvR] = await Promise.all([
    fetchBounded(() => scoped("GET", `/voice-ai/agents/${refs["voiceAgent.id"]}`), c.maxRetries),
    fetchBounded(() => scoped("GET", "/voice-ai/dashboard/call-logs", { query: { locationId: tenant.locationId } }), c.maxRetries),
    fetchBounded(() => scoped("GET", `/locations/${tenant.locationId}/customValues`), c.maxRetries),
  ]);
  const unavailable = [["agent", agentR], ["call_logs", logsR], ["custom_values", cvR]].filter(([, r]) => !r.ok).map(([n, r]) => `${n}: ${r.error}`);
  if (unavailable.length) {
    s.unknownTicks += 1;
    findings.push({ severity: s.unknownTicks >= c.unknownEscalateAfterTicks ? "high" : "medium", type: "telemetry_unavailable", detail: unavailable.join("; ") });
  } else s.unknownTicks = 0;

  if (agentR.ok) for (const d of detectDrift(plan, { agent: agentR.data }, refs)) findings.push({ severity: d.severity, type: "config_drift", detail: d.what });

  if (logsR.ok) {
    const logs = logsR.data.callLogs ?? logsR.data.logs ?? [];
    const newest = logs.reduce((m, l) => Math.max(m, Date.parse(l.createdAt) || 0), 0);
    const ageMin = newest ? (now - newest) / 60000 : Infinity;
    if (tenant.inBusinessHours?.(now) && ageMin > c.staleTelemetryMinutes) findings.push({ severity: "medium", type: "telemetry_stale", detail: newest ? `newest call ${Math.round(ageMin)} min old` : "no calls in window" });
    const seen = new Set(s.seenCalls ?? []);
    const fresh = logs.filter((l) => !seen.has(l.id));
    for (const l of fresh) {
      const emergency = c.emergencyPatterns.some((p) => new RegExp(p, "i").test(String(l.transcript ?? "").split("\n").filter((x) => /^human:/i.test(x)).join(" ")));
      const escalated = (l.executedCallActions ?? []).some((a) => /^AIW-ESC-S1\b/.test(a.actionName ?? ""));
      if (emergency && !escalated) findings.push({ severity: "critical", type: "emergency_not_escalated", detail: `call ${l.id}` });
      seen.add(l.id);
    }
    s.seenCalls = [...seen].slice(-500);
    s.minutes = (s.minutes ?? 0) + fresh.reduce((m, l) => m + Math.ceil(Math.max(l.duration ?? 0, 1) / 60), 0);
    if (s.minutes * c.costPerMinute >= c.spendAlertUsd) findings.push({ severity: "high", type: "spend_threshold", detail: `${s.minutes} min ≈ $${(s.minutes * c.costPerMinute).toFixed(2)}` });
  }

  if (cvR.ok) {
    const values = Object.fromEntries((cvR.data.customValues ?? []).map((v) => [v.name, v.value]));
    const open = gateOpen(values);
    const authorized = Boolean(authorization && !authorization.revoked_at && authorization.authorization_id === values.aiw_entitlement);
    if (open && !authorized) { findings.push({ severity: "critical", type: "entitlement_without_authorization", detail: "gate open without an active matching authorization" }); actions.push({ type: "revoke", automatic: true, reason: "fail-safe: gate open without authorization" }); }
    if (!open && authorized) findings.push({ severity: "medium", type: "entitlement_pending", detail: "authorized but gate closed (expansion not run or interrupted)" });
  }

  if (findings.some((f) => f.severity === "critical" && f.type === "config_drift")) actions.push({ type: "propose_suspension", automatic: false, reason: "critical drift: Founder/ops decision" });
  const health = unavailable.length ? "unknown" : findings.some((f) => f.severity === "critical") ? "critical" : findings.some((f) => f.severity === "high") ? "degraded" : findings.some((f) => f.severity === "medium") ? "degraded" : "ok";
  s.heartbeatAt = now;
  return { health, findings, actions, state: s };
}

// ---- Auditable incident log: append-only JSONL, each record chained to the previous one by SHA-256 ----
const hashOf = (rec) => createHash("sha256").update(JSON.stringify(rec)).digest("hex");

export function appendIncident(file, rec) {
  const lines = existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean) : [];
  const prev = lines.length ? JSON.parse(lines.at(-1)).hash : "genesis";
  const body = { ...rec, seq: lines.length + 1, prev_hash: prev };
  const out = { ...body, hash: hashOf(body) };
  appendFileSync(file, JSON.stringify(out) + "\n");
  return out;
}

/** Returns [] if the chain is intact, else the problems found (edits, deletions, reordering). */
export function verifyIncidentLog(file) {
  if (!existsSync(file)) return [];
  const errs = [];
  let prev = "genesis";
  readFileSync(file, "utf8").trim().split("\n").filter(Boolean).forEach((l, i) => {
    const { hash, ...body } = JSON.parse(l);
    if (body.seq !== i + 1) errs.push(`record ${i + 1}: sequence ${body.seq}`);
    if (body.prev_hash !== prev) errs.push(`record ${i + 1}: chain broken`);
    if (hashOf(body) !== hash) errs.push(`record ${i + 1}: content altered`);
    prev = hash;
  });
  return errs;
}

/** Turns findings into incident records (one per new finding type+detail), and resolves only on verified recovery. */
export function recordFindings(file, tenantId, findings, now, open = {}) {
  const opened = [];
  for (const f of findings.filter((x) => ["critical", "high"].includes(x.severity))) {
    const key = `${f.type}:${f.detail}`;
    if (open[key]) continue;
    const rec = appendIncident(file, { kind: "incident.opened", incident_id: `inc_${createHash("sha256").update(tenantId + key + now).digest("hex").slice(0, 10)}`, tenant_id: tenantId, severity: f.severity, type: f.type, detail: f.detail, at: new Date(now).toISOString() });
    open[key] = rec.incident_id;
    opened.push(rec);
  }
  return opened;
}

/** Recovery verification: an incident closes only with a passing probe AND a clean drift check. */
export function resolveIncident(file, incidentId, { probePassed, driftFindings }, now) {
  if (!probePassed || driftFindings.length) return { resolved: false, reason: !probePassed ? "probe not passed" : "drift remains" };
  appendIncident(file, { kind: "incident.resolved", incident_id: incidentId, verification: { probe: "passed", drift: "clean" }, at: new Date(now).toISOString() });
  return { resolved: true };
}

// ---- Monitoring the monitor ----
export function writeHeartbeat(file, now, info = {}) { writeFileSync(`${file}.tmp`, JSON.stringify({ at: now, ...info })); renameSync(`${file}.tmp`, file); }

/** Run by an INDEPENDENT scheduler (different host/service from the monitor). Missing or stale heartbeat → alert. */
export function checkHeartbeat(file, now, maxAgeMinutes = DEFAULTS.heartbeatMaxAgeMinutes) {
  if (!existsSync(file)) return { ok: false, reason: "no heartbeat" };
  const { at } = JSON.parse(readFileSync(file, "utf8"));
  const age = (now - at) / 60000;
  return age <= maxAgeMinutes ? { ok: true, age_minutes: Math.round(age) } : { ok: false, reason: `heartbeat ${Math.round(age)} min old` };
}
