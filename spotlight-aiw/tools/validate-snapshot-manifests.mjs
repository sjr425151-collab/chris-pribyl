#!/usr/bin/env node
// Validates snapshots/*/manifest.json against the schema plus AIW rules, and cross-checks that the
// Front Desk template's required workflows and data-extraction fields exist in SNAP-001.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSchema } from "./validate-skills.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export function checkManifest(m, template) {
  const schema = JSON.parse(readFileSync(path.join(ROOT, "schemas", "snapshot-manifest.schema.json"), "utf8"));
  const errors = validateSchema(schema, m);
  if (errors.length) return errors;
  const names = new Set();
  for (const a of m.assets) {
    const k = `${a.type}:${a.name}`;
    if (names.has(k)) errors.push(`duplicate asset ${k}`);
    names.add(k);
  }
  if (!m.assets.some((a) => a.type === "custom_value" && a.name === m.entitlement_gate.custom_value && !a.gated)) errors.push("entitlement gate custom value missing or itself gated");
  for (const a of m.assets.filter((x) => x.agent === "front-desk")) if (a.gated) errors.push(`front-desk asset must work in trial: ${a.name}`);
  for (const a of m.assets.filter((x) => x.type === "workflow" && ["lead-response", "appointments", "follow-up", "exec-intel"].includes(x.agent))) if (!a.gated) errors.push(`workforce workflow must be gated: ${a.name}`);
  for (const forbidden of ["phone", "contact", "integration"]) if (m.assets.some((a) => a.type.includes(forbidden))) errors.push(`asset type ${forbidden} cannot travel in a snapshot`);
  if (template && m.snapshot_id === "SLM-AIW-SNAP-001") {
    for (const w of template.required_snapshot_workflows) if (!names.has(`workflow:${w}`)) errors.push(`template requires workflow not in manifest: ${w}`);
    for (const d of template.data_extraction) if (!names.has(`custom_field:${d.field_key}`)) errors.push(`template extraction field not in manifest: ${d.field_key}`);
  }
  return errors;
}

export function checkAll() {
  const dir = path.join(ROOT, "snapshots");
  const template = JSON.parse(readFileSync(path.join(ROOT, "templates", "front-desk", "0.1.0", "template.json"), "utf8"));
  const out = [];
  for (const d of readdirSync(dir)) {
    const f = path.join(dir, d, "manifest.json");
    if (!existsSync(f)) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    if (m.snapshot_id !== d) out.push(`${d}: directory does not match snapshot_id ${m.snapshot_id}`);
    out.push(...checkManifest(m, template).map((e) => `${d}: ${e}`));
  }
  return out;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const errors = checkAll();
  if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join("\n")); process.exit(1); }
  console.log("✓ snapshot manifests valid");
}
