import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkAll, checkManifest } from "./validate-snapshot-manifests.mjs";

const j = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const m = j("../snapshots/SLM-AIW-SNAP-001/manifest.json");
const t = j("../templates/front-desk/0.1.0/template.json");
const clone = (x) => JSON.parse(JSON.stringify(x));

test("AC-S21-01 committed manifests validate", () => assert.deepEqual(checkAll(), []));

test("ungated workforce workflow is rejected", () => {
  const x = clone(m);
  x.assets.find((a) => a.name === "AIW-FN Nurture Sequence").gated = false;
  assert.ok(checkManifest(x, t).some((e) => e.includes("must be gated")));
});

test("missing template-required workflow is rejected", () => {
  const x = clone(m);
  x.assets = x.assets.filter((a) => a.name !== "AIW-ESC-S1 Emergency");
  assert.ok(checkManifest(x, t).some((e) => e.includes("AIW-ESC-S1 Emergency")));
});

test("gated front-desk asset is rejected (trial must work)", () => {
  const x = clone(m);
  x.assets.find((a) => a.name === "AIW-FD Post-Call").gated = true;
  assert.ok(checkManifest(x, t).some((e) => e.includes("must work in trial")));
});

test("non-AIW asset names are rejected", () => {
  const x = clone(m);
  x.assets.push({ type: "tag", name: "vip", agent: "shared", gated: false });
  assert.ok(checkManifest(x, t).length > 0);
});
