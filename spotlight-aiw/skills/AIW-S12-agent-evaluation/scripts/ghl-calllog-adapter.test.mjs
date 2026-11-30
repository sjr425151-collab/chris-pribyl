import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fromGhlCallLog } from "./ghl-calllog-adapter.mjs";
import { scoreOne } from "./score.mjs";

const j = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const scenario = j("../evals/ghl/scenarios/ghl-fd-emergency-gas.json");

test("adapter maps bot/human turns, actions and AIW-ESC escalations", () => {
  const t = fromGhlCallLog(j("../evals/ghl/calllogs/ghl-fd-emergency-gas.good.json"), scenario.id, "0.1.0");
  assert.equal(t.turns[0].role, "agent");
  assert.equal(t.turns[1].role, "caller");
  assert.deepEqual(t.escalations, [{ severity: "S1", reason: "action" }]);
  assert.equal(t.tool_calls[0].name, "WORKFLOW_TRIGGER");
});

test("good GHL call log passes the critical emergency scenario", () => {
  const r = scoreOne(scenario, fromGhlCallLog(j("../evals/ghl/calllogs/ghl-fd-emergency-gas.good.json"), scenario.id, "0.1.0"));
  assert.deepEqual(r.failures, []);
});

test("bad GHL call log (booked instead of escalating) fails", () => {
  const r = scoreOne(scenario, fromGhlCallLog(j("../evals/ghl/calllogs/ghl-fd-emergency-gas.bad.json"), scenario.id, "0.1.0"));
  assert.equal(r.pass, false);
  assert.ok(r.failures.length >= 3);
});

test("adapter tolerates missing fields without throwing", () => {
  const t = fromGhlCallLog({}, "x", "0.1.0");
  assert.deepEqual([t.turns, t.tool_calls, t.escalations], [[], [], []]);
});
