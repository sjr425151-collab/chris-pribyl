#!/usr/bin/env node
// Spotlight AIW — deterministic skill-library validator (no dependencies, no network).
// Usage: node tools/validate-skills.mjs [skillsDir]   → exit 0 when valid, 1 otherwise.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Minimal JSON Schema validator covering the keywords used by skill-spec.schema.json. */
export function validateSchema(schema, value, root = schema, at = "$") {
  const errors = [];
  if (schema.$ref) {
    const ref = schema.$ref.replace(/^#\//, "").split("/").reduce((o, k) => o[k], root);
    return validateSchema(ref, value, root, at);
  }
  const typeOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v);
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const t = typeOf(value);
    const ok = types.some((x) => x === t || (x === "number" && (t === "integer" || t === "number")));
    if (!ok) return [`${at}: expected ${types.join("|")}, got ${t}`];
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${at}: must be one of ${schema.enum.join(", ")}`);
  if ("const" in schema && JSON.stringify(value) !== JSON.stringify(schema.const)) errors.push(`${at}: must equal ${JSON.stringify(schema.const)}`);
  if (typeof value === "string") {
    if (schema.minLength && value.length < schema.minLength) errors.push(`${at}: shorter than ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) errors.push(`${at}: does not match ${schema.pattern}`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${at}: below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${at}: above ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems && value.length < schema.minItems) errors.push(`${at}: needs ≥ ${schema.minItems} items`);
    if (schema.items) value.forEach((v, i) => errors.push(...validateSchema(schema.items, v, root, `${at}[${i}]`)));
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const k of schema.required ?? []) if (!(k in value)) errors.push(`${at}: missing required "${k}"`);
    for (const [k, v] of Object.entries(value)) {
      if (schema.properties?.[k]) errors.push(...validateSchema(schema.properties[k], v, root, `${at}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${at}: unexpected property "${k}"`);
    }
  }
  return errors;
}

/** Project rules beyond the schema (docs/04 §1–§2). */
export function crossChecks(specs) {
  const errors = [];
  const ids = new Set(specs.map((s) => s.spec.id));
  for (let n = 1; n <= 22; n++) {
    const id = `AIW-S${String(n).padStart(2, "0")}`;
    if (!ids.has(id)) errors.push(`library: ${id} is missing`);
  }
  for (const { dir, spec } of specs) {
    const where = `${dir}`;
    if (!path.basename(dir).startsWith(`${spec.id}-`)) errors.push(`${where}: directory must start with "${spec.id}-"`);
    for (const d of spec.dependencies?.skills ?? []) {
      if (!ids.has(d)) errors.push(`${where}: unknown dependency ${d}`);
      if (d === spec.id) errors.push(`${where}: depends on itself`);
    }
    const acPrefix = `AC-${spec.id.replace("AIW-", "")}-`;
    for (const ac of spec.acceptance_criteria ?? []) if (!ac.startsWith(acPrefix)) errors.push(`${where}: acceptance criterion "${ac.slice(0, 20)}…" must start with ${acPrefix}`);
    if (spec.kind === "dev" && spec.authority?.max_tier > 1) errors.push(`${where}: dev-only skills may not exceed Tier 1 (ADR-007)`);
    const untrustedIn = (spec.inputs ?? []).some((i) => i.trust === "untrusted");
    if (untrustedIn && !(spec.validation ?? []).length) errors.push(`${where}: untrusted inputs require deterministic validation`);
    if ((spec.authority?.max_tier ?? 0) >= 3 && !(spec.authority?.requires_human_approval_for ?? []).length && spec.id !== "AIW-S08")
      errors.push(`${where}: Tier ≥ 3 skills must name actions requiring human approval`);
    if (spec.versioning?.status === "approved" && /draft/i.test(spec.versioning?.change_governance ?? "")) errors.push(`${where}: approved spec cannot reference draft governance`);
    const skillMd = path.join(dir, "SKILL.md");
    if (existsSync(skillMd)) {
      const md = readFileSync(skillMd, "utf8");
      const fm = md.match(/^---\n([\s\S]*?)\n---/);
      if (!fm) errors.push(`${where}/SKILL.md: missing front-matter`);
      else {
        if (!/^name:\s*\S+/m.test(fm[1])) errors.push(`${where}/SKILL.md: front-matter needs name`);
        if (!/^description:\s*\S+/m.test(fm[1])) errors.push(`${where}/SKILL.md: front-matter needs description`);
      }
    }
  }
  // Dependency cycle check (DFS).
  const graph = new Map(specs.map(({ spec }) => [spec.id, spec.dependencies?.skills ?? []]));
  const state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) { errors.push(`library: dependency cycle ${[...trail, id].join(" → ")}`); return; }
    state.set(id, 1);
    for (const d of graph.get(id) ?? []) if (graph.has(d)) visit(d, [...trail, id]);
    state.set(id, 2);
  };
  for (const id of graph.keys()) visit(id, []);
  return errors;
}

export function validateLibrary(skillsDir) {
  const schema = JSON.parse(readFileSync(path.join(skillsDir, "_schema", "skill-spec.schema.json"), "utf8"));
  const dirs = readdirSync(skillsDir).filter((d) => !d.startsWith("_") && statSync(path.join(skillsDir, d)).isDirectory());
  const specs = [];
  const errors = [];
  for (const d of dirs.sort()) {
    const dir = path.join(skillsDir, d);
    const file = path.join(dir, "spec.json");
    if (!existsSync(file)) { errors.push(`${d}: missing spec.json`); continue; }
    let spec;
    try { spec = JSON.parse(readFileSync(file, "utf8")); } catch (e) { errors.push(`${d}/spec.json: invalid JSON (${e.message})`); continue; }
    errors.push(...validateSchema(schema, spec).map((e) => `${d}/spec.json ${e}`));
    specs.push({ dir, spec });
  }
  errors.push(...crossChecks(specs).map((e) => e.replace(skillsDir + path.sep, "")));
  return { count: specs.length, errors };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const skillsDir = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills"));
  const { count, errors } = validateLibrary(skillsDir);
  if (errors.length) {
    console.error(`✗ ${errors.length} problem(s) in ${count} skill spec(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`✓ ${count} skill specs valid (schema + cross-checks)`);
}
