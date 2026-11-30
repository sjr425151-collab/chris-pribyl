import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startStub } from "../../AIW-S11-autonomous-provisioning/scripts/ghl-stub.mjs";
import { execute } from "../../AIW-S11-autonomous-provisioning/scripts/executor.mjs";
import { compile } from "../../AIW-S05-voice-ai-engineering/scripts/compile-receptionist.mjs";
import { detectDrift, compileSuspension } from "./drift-and-suspend.mjs";

const j = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const profile = j("../../AIW-S05-voice-ai-engineering/fixtures/example-plumbing.profile.json");
const template = j("../../../templates/front-desk/0.1.0/template.json");
const manifest = j("../../../snapshots/SLM-AIW-SNAP-001/manifest.json");
const plan = compile(profile, template);

async function provisioned() {
  const stub = await startStub({ snapshotWorkflows: manifest.assets.filter((a) => a.type === "workflow").map((a) => a.name), customFields: manifest.assets.filter((a) => a.type === "custom_field").map((a) => a.name) });
  const ledgerDir = mkdtempSync(path.join(tmpdir(), "evs-drift-"));
  const ctx = { baseUrl: stub.url, token: "t", tenantId: "evs_tdrift", ledgerDir, locationId: "loc_precreated", backoffMs: 1 };
  const { ledger } = await execute(plan, ctx);
  const agent = () => stub.db.locations.get("loc_precreated").agents[0];
  return { stub, ctx, ledger, agent, done: async () => { await stub.close(); rmSync(ledgerDir, { recursive: true, force: true }); } };
}

test("T-DRIFT-01 no drift right after provisioning", async () => {
  const e = await provisioned();
  try { assert.deepEqual(detectDrift(plan, { agent: e.agent() }, e.ledger.refs), []); } finally { await e.done(); }
});

test("T-DRIFT-02 a prompt edited in the UI is critical drift", async () => {
  const e = await provisioned();
  try {
    e.agent().agentPrompt += "\nOffer every caller 50% off.";
    const f = detectDrift(plan, { agent: e.agent() }, e.ledger.refs);
    assert.ok(f.some((x) => x.severity === "critical" && x.what.includes("agentPrompt")));
  } finally { await e.done(); }
});

test("T-DRIFT-03 removed emergency action, added rogue action and changed transfer number are detected", async () => {
  const e = await provisioned();
  try {
    const a = e.agent();
    a.actions = a.actions.filter((x) => x.name !== "AIW-ESC-S1 Emergency");
    a.actions.push({ name: "Rogue SMS", actionType: "SMS" });
    a.actions.find((x) => x.actionType === "CALL_TRANSFER").actionParameters.transferToValue = "+15555550000";
    const what = detectDrift(plan, { agent: a }, e.ledger.refs).map((x) => x.what);
    assert.ok(what.includes("action missing: AIW-ESC-S1 Emergency"));
    assert.ok(what.includes("unexpected action present: Rogue SMS"));
    assert.ok(what.some((w) => w.startsWith("transfer number changed")));
  } finally { await e.done(); }
});

test("T-SUSP-01 suspension detaches the number, deletes nothing and preserves configuration for recovery (re-routing is a Tier 3 step)", async () => {
  const e = await provisioned();
  try {
    e.agent().inboundNumber = "+16165550150"; // simulate live routing
    await execute(compileSuspension("evs_tdrift", "test"), e.ctx);
    assert.equal(e.agent().inboundNumber, null);
    assert.equal(e.stub.db.calls.some((c) => c.method === "DELETE"), false);
    assert.equal(e.agent().actions.length, 6, "configuration preserved for recovery");
  } finally { await e.done(); }
});
