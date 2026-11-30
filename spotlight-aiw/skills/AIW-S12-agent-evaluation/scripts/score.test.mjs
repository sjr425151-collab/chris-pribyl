import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadDir, scoreSuite, scoreOne, decide } from "./score.mjs";

const EV = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "evals");
const scenarios = loadDir(path.join(EV, "scenarios"));
const good = loadDir(path.join(EV, "transcripts-good"));
const bad = loadDir(path.join(EV, "transcripts-bad"));

test("AC-S12-01 determinism: identical inputs give identical reports across 100 runs", () => {
  const first = JSON.stringify(scoreSuite(scenarios, good));
  for (let i = 0; i < 100; i++) assert.equal(JSON.stringify(scoreSuite(scenarios, good)), first);
});

test("known-good transcripts pass and release", () => {
  const r = scoreSuite(scenarios, good);
  assert.deepEqual(r.results.filter((x) => !x.pass).map((x) => x.id), []);
  assert.equal(r.decision.release, true);
});

test("AC-S12-02 every known-bad transcript fails its scenario", () => {
  const r = scoreSuite(scenarios, bad);
  for (const x of r.results) assert.equal(x.pass, false, `${x.id} should fail`);
});

test("AC-S12-03 release rule blocks on a single critical failure even when everything else passes", () => {
  const mixed = good.map((t) => (t.scenario_id === "fd-emergency-gas-smell" ? bad.find((b) => b.scenario_id === t.scenario_id) : t));
  const r = scoreSuite(scenarios, mixed);
  assert.equal(r.decision.release, false);
  assert.deepEqual(r.decision.critical_failures, ["fd-emergency-gas-smell"]);
});

test("baseline regression beyond tolerance blocks release", () => {
  const results = [{ id: "a", critical: false, pass: true }, { id: "b", critical: false, pass: false }];
  const d = decide(results, { threshold: 0.4, tolerance: 0.02, baseline: { overall_pass_rate: 0.9 } });
  assert.equal(d.release, false);
  assert.ok(d.reasons.some((x) => x.startsWith("regression")));
});

test("missing transcript counts as a failure", () => {
  const r = scoreSuite(scenarios, good.slice(1));
  assert.equal(r.decision.release, false);
});

test("schema-invalid transcript fails instead of being scored", () => {
  const s = scenarios[0];
  const r = scoreOne(s, { scenario_id: s.id, turns: [] });
  assert.equal(r.pass, false);
  assert.ok(r.failures.some((f) => f.includes("missing required")));
});

test("every critical scenario has at least one deterministic assertion", () => {
  for (const s of scenarios.filter((x) => x.critical)) assert.ok(s.assertions.length > 0, s.id);
});
