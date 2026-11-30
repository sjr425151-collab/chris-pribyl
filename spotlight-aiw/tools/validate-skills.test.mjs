import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateLibrary } from "./validate-skills.mjs";

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills");

function withCopy(mutate) {
  const dir = mkdtempSync(path.join(tmpdir(), "aiw-skills-"));
  cpSync(SKILLS, dir, { recursive: true });
  try { mutate(dir); return validateLibrary(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}
function editSpec(dir, folder, fn) {
  const f = path.join(dir, folder, "spec.json");
  const s = JSON.parse(readFileSync(f, "utf8"));
  fn(s);
  writeFileSync(f, JSON.stringify(s));
}

test("the committed library is valid", () => {
  const r = validateLibrary(SKILLS);
  assert.deepEqual(r.errors, []);
  assert.equal(r.count, 22);
});

test("missing required section is rejected", () => {
  const r = withCopy((d) => editSpec(d, "AIW-S01-business-discovery", (s) => delete s.failure_modes));
  assert.ok(r.errors.some((e) => e.includes('missing required "failure_modes"')));
});

test("bad acceptance-criterion format is rejected", () => {
  const r = withCopy((d) => editSpec(d, "AIW-S02-knowledge-extraction", (s) => (s.acceptance_criteria = ["works well"])));
  assert.ok(r.errors.some((e) => e.includes("acceptance_criteria")));
});

test("dependency cycle is detected", () => {
  const r = withCopy((d) => editSpec(d, "AIW-S13-security-privacy-compliance", (s) => (s.dependencies.skills = ["AIW-S12"])));
  assert.ok(r.errors.some((e) => e.includes("dependency cycle")));
});

test("dev-only skill above Tier 1 is rejected", () => {
  const r = withCopy((d) => editSpec(d, "AIW-S04-agent-prompt-engineering", (s) => (s.authority.max_tier = 3)));
  assert.ok(r.errors.some((e) => e.includes("dev-only skills may not exceed Tier 1")));
});

test("unknown property is rejected", () => {
  const r = withCopy((d) => editSpec(d, "AIW-S05-voice-ai-engineering", (s) => (s.extra = 1)));
  assert.ok(r.errors.some((e) => e.includes('unexpected property "extra"')));
});

test("missing skill in the library is reported", () => {
  const r = withCopy((d) => rmSync(path.join(d, "AIW-S18-client-lifecycle"), { recursive: true }));
  assert.ok(r.errors.some((e) => e.includes("AIW-S18 is missing")));
});

import { validateSchema } from "./validate-skills.mjs";
test("const keyword is enforced (regression: pending payments were accepted)", () => {
  assert.deepEqual(validateSchema({ const: "succeeded" }, "succeeded"), []);
  assert.ok(validateSchema({ const: "succeeded" }, "pending").length === 1);
  assert.ok(validateSchema({ const: 49500 }, 100).length === 1);
});
