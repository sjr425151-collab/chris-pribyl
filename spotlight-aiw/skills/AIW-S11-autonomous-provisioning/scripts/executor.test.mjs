// OFFLINE integration tests: executor ↔ local GHL stub (real HTTP on 127.0.0.1). These prove executor logic only;
// GHL behaviour is verified by the live tests in docs/13 §5 under AUTH-002.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startStub } from "./ghl-stub.mjs";
import { execute, LockedError, InterruptError } from "./executor.mjs";
import { compile } from "../../AIW-S05-voice-ai-engineering/scripts/compile-receptionist.mjs";
import { compileExpansion, compileRevocation, checkExpansionPlan, checkAuthorization, gateOpen, GATE } from "./compile-expansion.mjs";
import { Meter } from "../../../tools/sandbox-meter.mjs";
import { validateSchema } from "../../../tools/validate-skills.mjs";

const j = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const opsEventSchema = j("../../../schemas/ops-event.schema.json");
const profile = j("../../AIW-S05-voice-ai-engineering/fixtures/example-plumbing.profile.json");
const template = j("../../../templates/front-desk/0.1.0/template.json");
const manifest = j("../../../snapshots/SLM-AIW-SNAP-001/manifest.json");
const workflows = manifest.assets.filter((a) => a.type === "workflow").map((a) => a.name);
const fields = manifest.assets.filter((a) => a.type === "custom_field").map((a) => a.name);
const TENANT = "evs_t0test";
const AUTH = {
  authorization_id: "EVS-AUTH-TEST0001", product_id: "SLM-AIW-001", tenant_id: TENANT, election: "workforce_upgrade",
  authorized_by: { name: "Synthetic Owner", email: "owner@example.com", role: "owner" }, authorized_at: "2026-11-30T10:00:00Z", terms_version: "test-fixture",
  payment: { provider: "stripe", reference: "pi_test_synthetic", status: "succeeded", implementation_cents: 49500, recurring_cents: 49900, verified_via: "signed_webhook", verified_at: "2026-11-30T10:01:00Z", livemode: false },
};
const clone = (x) => JSON.parse(JSON.stringify(x));
const trialPlan = compile(profile, template);

async function env(opts = {}) {
  const stub = await startStub({ snapshotWorkflows: workflows, customFields: fields, ...opts });
  const ledgerDir = mkdtempSync(path.join(tmpdir(), "evs-ledger-"));
  // Starter-plan mode: the sub-account was created in the UI from SNAP-001; we hold a location token.
  const locationId = "loc_precreated";
  const ctx = { baseUrl: stub.url, token: "test-location-token", tenantId: TENANT, ledgerDir, locationId, backoffMs: 1 };
  return { stub, ctx, done: async () => { await stub.close(); rmSync(ledgerDir, { recursive: true, force: true }); } };
}
const L = (stub) => stub.db.locations.get("loc_precreated");
const posts = (stub) => stub.db.calls.filter((c) => c.method === "POST").length;

test("Starter mode: trial plan provisions into a pre-created sub-account without POST /locations/", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    assert.equal(stub.db.calls.some((c) => c.path === "/locations/"), false);
    assert.equal(L(stub).agents.length, 1);
    assert.equal(L(stub).agents[0].actions.length, 6);
    assert.equal(L(stub).faqs.length, 2);
    assert.equal(L(stub).customValues.length, 6);
    assert.ok(stub.db.calls.every((c) => c.auth === "Bearer test-location-token"));
  } finally { await done(); }
});

test("T-IDEM-01 duplicate request: a second identical run sends no creates", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    const before = posts(stub);
    await execute(trialPlan, ctx);
    assert.equal(posts(stub), before);
  } finally { await done(); }
});

test("T-IDEM-02 lost ledger: re-run adopts existing assets by name, no duplicates", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    rmSync(path.join(ctx.ledgerDir, TENANT), { recursive: true });
    await execute(trialPlan, ctx);
    assert.equal(L(stub).agents.length, 1);
    assert.equal(L(stub).agents[0].actions.length, 6);
    assert.equal(L(stub).faqs.length, 2);
    assert.equal(L(stub).customValues.length, 6);
  } finally { await done(); }
});

test("T-FAIL-01 transient 500 is retried and succeeds once", async () => {
  const { stub, ctx, done } = await env({ failures: { "POST /voice-ai/actions": [2] } });
  try {
    await execute(trialPlan, ctx);
    assert.equal(L(stub).agents[0].actions.length, 6);
  } finally { await done(); }
});

test("T-FAIL-02 persistent failure stops the run; the next run resumes without duplicates", async () => {
  const { stub, ctx, done } = await env({ failures: { "POST /voice-ai/actions": [2, 3, 4] } });
  try {
    await assert.rejects(execute(trialPlan, ctx), /HTTP 500/);
    assert.ok(L(stub).agents[0].actions.length < 6);
    await execute(trialPlan, ctx);
    assert.equal(L(stub).agents[0].actions.length, 6);
    assert.equal(L(stub).agents.length, 1);
  } finally { await done(); }
});

test("T-INT-01 interrupted provisioning resumes to the same end state", async () => {
  const { stub, ctx, done } = await env();
  try {
    await assert.rejects(execute(trialPlan, { ...ctx, stopAfter: 5 }), InterruptError);
    await execute(trialPlan, ctx);
    assert.equal(L(stub).customValues.length, 6);
    assert.equal(L(stub).agents[0].actions.length, 6);
  } finally { await done(); }
});

test("T-CONC-01 concurrent runs for one tenant: one is rejected, nothing duplicated", async () => {
  const { stub, ctx, done } = await env({ latencyMs: 5 });
  try {
    const results = await Promise.allSettled([execute(trialPlan, ctx), execute(trialPlan, ctx)]);
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    assert.ok(results.some((r) => r.status === "rejected" && r.reason instanceof LockedError));
    assert.equal(L(stub).agents.length, 1);
  } finally { await done(); }
});

test("T-RTE-01 the live-routing op never runs without explicit authorization", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    assert.equal(stub.db.calls.some((c) => c.method === "PATCH"), false);
    assert.equal(L(stub).agents[0].inboundNumber, undefined);
  } finally { await done(); }
});

test("T-PROV-02 API sub-account creation without an agency token fails closed (Starter plan)", async () => {
  const { ctx, done } = await env();
  try {
    await assert.rejects(execute(trialPlan, { ...ctx, locationId: undefined }), /agency token|unresolved/);
  } finally { await done(); }
});

test("T-ENT-01 expansion is refused without a valid, payment-verified authorization", () => {
  assert.throws(() => compileExpansion(profile, TENANT, { ...AUTH, payment: { ...AUTH.payment, status: "pending" } }, { allowTestMode: true }), /expansion refused/);
  assert.throws(() => compileExpansion(profile, "evs_tother", AUTH, { allowTestMode: true }), /not evs_tother/);
  assert.throws(() => compileExpansion(profile, TENANT, AUTH), /test-mode payment/);
  assert.throws(() => compileExpansion(profile, TENANT, { ...AUTH, payment: { ...AUTH.payment, livemode: true } }, { allowTestMode: true }), /live payment presented to the sandbox/);
  assert.throws(() => compileExpansion(profile, TENANT, { ...AUTH, payment: { ...AUTH.payment, verified_at: "2026-11-29T00:00:00Z" } }, { allowTestMode: true }), /before the customer's election/);
  assert.throws(() => compileExpansion(profile, TENANT, { ...AUTH, payment: { ...AUTH.payment, implementation_cents: 100 } }, { allowTestMode: true }), /expansion refused/);
  assert.throws(() => compileExpansion(profile, TENANT, { ...AUTH, revoked_at: "2026-11-30T11:00:00Z" }, { allowTestMode: true }), /revoked/);
  assert.deepEqual(checkAuthorization(AUTH, TENANT, { allowTestMode: true }), []);
});

test("T-ENT-02 entitlement gate spec: only exact dual values open it", () => {
  const on = { [GATE.plan_key]: "workforce", [GATE.entitlement_key]: "EVS-AUTH-TEST0001" };
  assert.equal(gateOpen(on), true);
  for (const bad of [{ ...on, aiw_plan: "Workforce" }, { ...on, aiw_plan: " workforce" }, { ...on, aiw_plan: "workforce\n" }, { ...on, aiw_plan: "true" },
    { ...on, aiw_entitlement: "none" }, { ...on, aiw_entitlement: "" }, { ...on, aiw_entitlement: "EVS-AUTH-" }, { aiw_plan: "workforce" }, { aiw_entitlement: "EVS-AUTH-TEST0001" }, {}])
    assert.equal(gateOpen(bad), false, JSON.stringify(bad));
});

test("T-EXP-01 expansion leaves the live receptionist and customer records untouched, opens the gate last", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    const receptionistBefore = clone({ agents: L(stub).agents, kbs: L(stub).kbs, faqs: L(stub).faqs, contacts: L(stub).contacts });
    const exp = compileExpansion(profile, TENANT, AUTH, { allowTestMode: true });
    assert.deepEqual(checkExpansionPlan(exp), []);
    await execute(exp, ctx);
    assert.deepEqual({ agents: L(stub).agents, kbs: L(stub).kbs, faqs: L(stub).faqs, contacts: L(stub).contacts }, receptionistBefore);
    assert.equal(L(stub).bots.length, 2);
    assert.ok(L(stub).bots.every((b) => b.mode === "off" && !b.channels.includes("SMS")));
    const cvs = Object.fromEntries(L(stub).customValues.map((c) => [c.name, c.value]));
    assert.equal(gateOpen(cvs), true);
    const cvWrites = stub.db.calls.filter((c) => c.path.includes("customValues") && c.method !== "GET").map((c) => c.body.name);
    assert.equal(cvWrites.at(-1), GATE.plan_key);
  } finally { await done(); }
});

test("T-EXP-02 expansion interrupted before the final op leaves the gate closed", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    const exp = compileExpansion(profile, TENANT, AUTH, { allowTestMode: true });
    await assert.rejects(execute(exp, { ...ctx, stopAfter: 3 }), InterruptError);
    assert.equal(gateOpen(Object.fromEntries(L(stub).customValues.map((c) => [c.name, c.value]))), false);
  } finally { await done(); }
});

test("T-EXP-03 the guard rejects plans that touch the receptionist, contacts, SMS or delete anything", () => {
  const exp = compileExpansion(profile, TENANT, AUTH, { allowTestMode: true });
  const bad = (mut) => { const p = clone(exp); mut(p); return checkExpansionPlan(p); };
  assert.ok(bad((p) => p.ops.unshift(trialPlan.ops.find((o) => o.op_key === "voiceAgent.create"))).length > 0);
  assert.ok(bad((p) => p.ops.unshift({ op_key: "x", app: "locations", method: "DELETE", path: "/contacts/{id}", body: {} })).length > 0);
  assert.ok(bad((p) => { p.ops[0].body.channels = ["SMS"]; }).some((e) => e.includes("A2P")));
  assert.ok(bad((p) => { p.ops[0].body.mode = "auto-pilot"; }).some((e) => e.includes("mode 'off'")));
  assert.ok(bad((p) => p.ops.push(p.ops.splice(2, 1)[0])).some((e) => e.includes("final operation")));
  assert.ok(bad((p) => p.ops.unshift({ op_key: "customValue.aiw_business_name", app: "locations", method: "POST", path: "/locations/{locationId}/customValues", body: { name: "aiw_business_name", value: "x" } })).some((e) => e.includes("only the entitlement gate")));
});

test("T-REV-01 revocation closes the gate first, turns bots off and deletes nothing", async () => {
  const { stub, ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    await execute(compileExpansion(profile, TENANT, AUTH, { allowTestMode: true }), ctx);
    const rev = compileRevocation(TENANT, "test");
    assert.deepEqual(checkExpansionPlan(rev), []);
    await execute(rev, ctx);
    assert.equal(gateOpen(Object.fromEntries(L(stub).customValues.map((c) => [c.name, c.value]))), false);
    assert.ok(L(stub).bots.every((b) => b.mode === "off"));
    assert.equal(stub.db.calls.some((c) => c.method === "DELETE"), false);
    assert.equal(L(stub).agents.length, 1);
  } finally { await done(); }
});

test("T-BUD-01 meter: the number fits under the stop; spend past the stop is refused; Founder reading wins", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "evs-meter-"));
  try {
    const m = new Meter(path.join(dir, "m.json"));
    assert.equal(m.authorize("number", 1.15).ok, true);
    m.record("number", 1.15, "num1");
    m.recordCallLogs([{ id: "c1", duration: 61 }, { id: "c1", duration: 61 }]);
    assert.equal(m.state.entries.filter((e) => e.kind === "call").length, 1, "each call log is costed once");
    assert.ok(Math.abs(m.estimatedSpend() - (1.15 + 2 * 0.1225)) < 1e-6, "61 s is billed as 2 minutes at conservative rates");
    assert.equal(m.authorize("big", 40).ok, false);
    m.recordFounderWalletReading(30, "checkpoint");
    assert.equal(m.status().alert, true);
    assert.equal(m.authorize("more", 6).ok, false);
    m.recordFounderWalletReading(35, "checkpoint");
    assert.equal(m.status().stopped, true);
    assert.equal(m.authorize("tiny", 0.01).ok, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("events: every run emits structured, correlated events", async () => {
  const { ctx, done } = await env();
  try {
    await execute(trialPlan, ctx);
    const ev = readFileSync(path.join(ctx.ledgerDir, TENANT, "events.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
    assert.equal(ev[0].type, "run.started");
    assert.equal(ev.at(-1).type, "run.completed");
    for (const e of ev) assert.deepEqual(validateSchema(opsEventSchema, e), [], JSON.stringify(e));
    assert.ok(ev.every((e) => e.product_id === "SLM-AIW-001" && e.tenant_id === TENANT && e.run_id === ev[0].run_id && e.plan_fingerprint === trialPlan.fingerprint));
  } finally { await done(); }
});
