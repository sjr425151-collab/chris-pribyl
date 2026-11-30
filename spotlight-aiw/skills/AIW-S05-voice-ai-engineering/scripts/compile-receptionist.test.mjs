import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compile, checkPlan } from "./compile-receptionist.mjs";
import { validateRequest } from "../../../tools/openapi-validate.mjs";

const load = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const profile = load("../fixtures/example-plumbing.profile.json");
const template = load("../../../templates/front-desk/0.1.0/template.json");
const clone = (x) => JSON.parse(JSON.stringify(x));

test("example profile compiles and passes every check", () => {
  const plan = compile(profile, template);
  assert.deepEqual(checkPlan(plan, profile, template), []);
});

test("compilation is deterministic (same fingerprint)", () => {
  assert.equal(compile(profile, template).fingerprint, compile(clone(profile), template).fingerprint);
});

test("GHL schema validation rejects a wrong type, a bad enum and an undocumented field", () => {
  const e1 = validateRequest("voice-ai", "POST", "/voice-ai/agents", { locationId: "x", maxCallDuration: "600" });
  const e2 = validateRequest("voice-ai", "POST", "/voice-ai/agents", { locationId: "x", language: "klingon" });
  const e3 = validateRequest("voice-ai", "POST", "/voice-ai/agents", { locationId: "x", inventedField: 1 });
  assert.ok(e1.some((e) => e.includes("maxCallDuration")));
  assert.ok(e2.some((e) => e.includes("language")));
  assert.ok(e3.some((e) => e.includes('undocumented field "inventedField"')));
});

test("an undocumented GHL operation is refused", () => {
  assert.throws(() => validateRequest("voice-ai", "POST", "/voice-ai/agents/clone", {}), /undocumented operation/);
});

test("invalid profiles are rejected before compiling", () => {
  const p = clone(profile);
  p.phones.owner_mobile = "616-555-0101";
  assert.throws(() => compile(p, template), /invalid business profile/);
});

test("a dollar amount outside approved wording fails the price check", () => {
  const plan = compile(profile, template);
  const agent = plan.ops.find((o) => o.op_key === "voiceAgent.create").body;
  agent.agentPrompt += "\nWater heaters cost about $1,200.";
  assert.ok(checkPlan(plan, profile, template).some((e) => e.includes("dollar amount")));
});

test("recording on requires the recording disclosure", () => {
  const p = clone(profile);
  p.policies.recording = "on_with_disclosure";
  const plan = compile(p, template);
  assert.match(plan.ops.find((o) => o.op_key === "voiceAgent.create").body.welcomeMessage, /may be recorded/);
  assert.deepEqual(checkPlan(plan, p, template), []);
});

test("no transfer line means no transfer action", () => {
  const p = clone(profile);
  delete p.phones.transfer_line;
  const plan = compile(p, template);
  assert.equal(plan.ops.some((o) => o.body?.actionType === "CALL_TRANSFER"), false);
});

test("live routing op is never executable by default", () => {
  const op = compile(profile, template).ops.find((o) => o.op_key === "routing.number");
  assert.equal(op.executable_by_default, false);
  assert.match(op.requires_authorization, /Tier 3/);
});

test("after-hours-only mode produces working hours that exclude business hours", () => {
  const p = clone(profile);
  p.hours.agent_answers = "after_hours_only";
  const wh = compile(p, template).ops.find((o) => o.op_key === "voiceAgent.create").body.agentWorkingHours;
  const mon = wh.find((d) => d.dayOfTheWeek === "MONDAY").intervals;
  assert.deepEqual(mon, [{ startHour: 0, startMinute: 0, endHour: 8, endMinute: 0 }, { startHour: 17, startMinute: 0, endHour: 23, endMinute: 59 }]);
  assert.equal(wh.find((d) => d.dayOfTheWeek === "SUNDAY").intervals[0].endHour, 23);
});
