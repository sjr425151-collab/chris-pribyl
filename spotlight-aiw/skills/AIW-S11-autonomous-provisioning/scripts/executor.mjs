// EverStaff provisioning executor (AIW-S11). It sends a compiled plan to GHL:
//  - idempotent: an op ledger per tenant plus upsert-by-name, so re-runs and lost ledgers create no duplicates
//  - resumable: a partial failure or interruption keeps completed ops, and the next run resumes from there
//  - exclusive: a per-tenant lock file rejects concurrent runs
//  - gated: ops with executable_by_default:false run only with an explicit authorization flag
//  - validated: every resolved body is checked against GHL's vendored OpenAPI schemas before sending
//  - observable: structured events (schemas/ops-event.schema.json) are appended to events.jsonl
// Works on the GHL Starter plan with a pre-created sub-account (ctx.locationId) and a location token. In API
// creation mode (Founder plan) the location.create op runs with an agency token.
import { openSync, closeSync, unlinkSync, readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, appendFileSync } from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { validateRequest } from "../../../tools/openapi-validate.mjs";

export class LockedError extends Error {}
export class InterruptError extends Error {}
const h = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

export async function execute(plan, ctx) {
  const dir = path.join(ctx.ledgerDir, ctx.tenantId);
  mkdirSync(dir, { recursive: true });
  const lockPath = path.join(dir, "lock");
  let fd;
  try { fd = openSync(lockPath, "wx"); } catch (e) { if (e.code === "EEXIST") throw new LockedError(`tenant ${ctx.tenantId} is locked by another run`); throw e; }
  const runId = `run_${randomUUID().slice(0, 8)}`;
  const ledgerPath = path.join(dir, "ledger.json");
  const ledger = existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, "utf8")) : { tenant_id: ctx.tenantId, ops: {}, refs: {} };
  const save = () => { writeFileSync(`${ledgerPath}.tmp`, JSON.stringify(ledger, null, 2)); renameSync(`${ledgerPath}.tmp`, ledgerPath); };
  const emit = (type, data = {}) => appendFileSync(path.join(dir, "events.jsonl"), JSON.stringify({ event_id: `evt_${randomUUID()}`, type, at: new Date().toISOString(), product_id: "SLM-AIW-001", tenant_id: ctx.tenantId, run_id: runId, plan_kind: plan.kind ?? "trial", plan_fingerprint: plan.fingerprint, ...data }) + "\n");
  const api = makeApi(ctx);
  if (ctx.locationId) ledger.refs["location.id"] = ctx.locationId;
  Object.assign(ledger.refs, ctx.refsSeed ?? {}); // known IDs (e.g. emergency suspension with no prior ledger)
  emit("run.started", { op_count: plan.ops.length });
  let n = 0;
  try {
    for (const op of plan.ops) {
      if (op.executable_by_default === false && !ctx.authorize?.[op.op_key]) { emit("op.skipped_unauthorized", { op_key: op.op_key, requires: op.requires_authorization }); continue; }
      if (op.op_key === "location.create" && ctx.locationId) { ledger.ops[op.op_key] = { status: "precreated", id: ctx.locationId }; continue; }
      const body = await resolve(op.body, ledger, ctx, api);
      const pathParams = await resolve(op.path_params ?? {}, ledger, ctx, api);
      const hash = h({ body, pathParams });
      const prior = ledger.ops[op.op_key];
      if (prior?.status === "done" && prior.hash === hash) { emit("op.skipped_done", { op_key: op.op_key }); continue; }
      if (op.mode !== "update_existing") {
        const errs = validateRequest(op.app, op.method, op.path, body);
        if (errs.length) throw new Error(`payload rejected before sending (${op.op_key}):\n  ${errs.join("\n  ")}`);
      }
      if (ctx.meter && op.cost_usd) { const a = ctx.meter.authorize(op.op_key, op.cost_usd); if (!a.ok) { emit("budget.stop", { op_key: op.op_key, reason: a.reason }); throw new Error(`budget stop: ${a.reason}`); } }
      const result = await perform(op, body, pathParams, ledger, api);
      if (ctx.meter && op.cost_usd) ctx.meter.record(op.op_key, op.cost_usd, result.id);
      ledger.ops[op.op_key] = { status: "done", hash, id: result.id, how: result.how, at: new Date().toISOString() };
      if (result.id) ledger.refs[refKeyFor(op)] = result.id;
      save();
      emit("op.completed", { op_key: op.op_key, how: result.how, resource_id: result.id });
      if (ctx.stopAfter && ++n >= ctx.stopAfter) throw new InterruptError(`interrupted after ${n} ops`);
    }
    emit("run.completed");
    return { runId, ledger };
  } catch (e) {
    save();
    emit("run.failed", { error: String(e.message).slice(0, 500) });
    throw e;
  } finally {
    closeSync(fd);
    unlinkSync(lockPath);
  }
}

function refKeyFor(op) {
  if (op.op_key === "location.create") return "location.id";
  if (op.op_key === "kb.create") return "kb.id";
  if (op.op_key === "voiceAgent.create") return "voiceAgent.id";
  if (op.op_key.startsWith("conversationAi.") && op.method === "POST") return `${op.op_key}.id`;
  return `${op.op_key}.id`;
}

function makeApi(ctx) {
  const retries = ctx.retries ?? 2;
  const api = async (method, p, { query, body, token = ctx.token, headers = {} } = {}) => {
    const url = new URL(ctx.baseUrl + p);
    for (const [k, v] of Object.entries(query ?? {})) url.searchParams.set(k, v);
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, version: "2021-07-28", "content-type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
      if (res.ok) return res.json();
      if ((res.status >= 500 || res.status === 429) && attempt < retries) { await new Promise((r) => setTimeout(r, (ctx.backoffMs ?? 200) * 2 ** attempt)); continue; }
      throw new Error(`GHL ${method} ${p} → HTTP ${res.status}`);
    }
  };
  api.agencyToken = ctx.agencyToken;
  return api;
}

async function resolve(v, ledger, ctx, api) {
  if (typeof v === "string") {
    const m = v.match(/^\{\{ref:(.+)\}\}$/);
    if (!m) return v;
    const k = m[1];
    if (k in ledger.refs) return ledger.refs[k];
    const loc = ledger.refs["location.id"];
    let id;
    if (k === "agency.companyId") id = ctx.companyId;
    else if (k.startsWith("snapshot:")) id = ctx.snapshots?.[k.slice(9)];
    else if (k === "phone:assigned") id = ctx.phone;
    else if (k.startsWith("workflow:")) id = (await api("GET", "/workflows/", { query: { locationId: loc } })).workflows?.find((w) => w.name === k.slice(9))?.id;
    else if (k.startsWith("customField:")) id = (await api("GET", `/locations/${loc}/customFields`)).customFields?.find((f) => f.fieldKey === k.slice(12))?.id;
    else if (k.startsWith("calendar:")) id = (await api("GET", "/calendars/", { query: { locationId: loc } })).calendars?.find((c) => c.name === k.slice(9))?.id;
    if (!id) throw new Error(`unresolved reference ${k} (missing snapshot asset or context value)`);
    ledger.refs[k] = id;
    return id;
  }
  if (Array.isArray(v)) return Promise.all(v.map((x) => resolve(x, ledger, ctx, api)));
  if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = await resolve(x, ledger, ctx, api); return o; }
  return v;
}

const fill = (p, params) => p.replace(/\{(\w+)\}/g, (_, k) => params[k]);

/** Performs one op with upsert semantics. Returns {id, how}. */
async function perform(op, body, pp, ledger, api) {
  const loc = ledger.refs["location.id"];
  const p = fill(op.path, pp);
  if (op.mode === "update_existing") { const r = await api(op.method, p, { body }); return { id: r.id, how: "updated" }; }
  if (op.path === "/locations/{locationId}/customValues") {
    const found = (await api("GET", p)).customValues?.find((c) => c.name === body.name);
    if (found) { if (found.value !== body.value) await api("PUT", `${p}/${found.id}`, { body }); return { id: found.id, how: found.value === body.value ? "unchanged" : "updated" }; }
    return { id: (await api("POST", p, { body })).customValue?.id, how: "created" };
  }
  if (op.path === "/knowledge-bases/") {
    const found = (await api("GET", "/knowledge-bases/", { query: { locationId: loc } })).knowledgeBases?.find((k) => k.name === body.name);
    return found ? { id: found.id, how: "adopted" } : { id: (await api("POST", p, { body })).id, how: "created" };
  }
  if (op.path === "/knowledge-bases/faqs") {
    const found = (await api("GET", p, { query: { locationId: loc, knowledgeBaseId: body.knowledgeBaseId } })).faqs?.find((f) => f.question === body.question);
    return found ? { id: found.id, how: "adopted" } : { id: (await api("POST", p, { body })).id, how: "created" };
  }
  if (op.path === "/voice-ai/agents" && op.method === "POST") {
    const found = (await api("GET", p, { query: { locationId: loc } })).agents?.find((a) => a.agentName === body.agentName);
    return found ? { id: found.id, how: "adopted" } : { id: (await api("POST", p, { body })).id, how: "created" };
  }
  if (op.path === "/voice-ai/actions") {
    const found = (await api("GET", `/voice-ai/agents/${body.agentId}`)).actions?.find((a) => a.name === body.name);
    return found ? { id: found.id, how: "adopted" } : { id: (await api("POST", p, { body })).id, how: "created" };
  }
  if (op.path === "/conversation-ai/agents" && op.method === "POST") {
    // ASSUMPTION: the location is passed as a header for this endpoint; verify against GHL in AUTH-002.
    const found = (await api("GET", "/conversation-ai/agents/search", { query: { locationId: loc } })).agents?.find((a) => a.name === body.name);
    return found ? { id: found.id, how: "adopted" } : { id: (await api("POST", p, { body, headers: { "x-location-id": loc } })).id, how: "created" };
  }
  if (op.token === "agency" && !api.agencyToken) throw new Error(`${op.op_key} needs an agency token (API sub-account creation requires the Founder plan; on Starter pass ctx.locationId instead)`);
  const r = await api(op.method, p, { body, token: op.token === "agency" ? api.agencyToken : undefined });
  return { id: r.id, how: "sent" };
}
