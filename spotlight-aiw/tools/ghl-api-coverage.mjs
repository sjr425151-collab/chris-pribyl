#!/usr/bin/env node
// Extracts endpoint coverage from GoHighLevel's official OpenAPI specs
// (github.com/GoHighLevel/highlevel-api-docs). Deterministic, offline.
// Usage: node tools/ghl-api-coverage.mjs <path-to-highlevel-api-docs> [--json] [--apps a,b,c]
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const METHODS = ["get", "post", "put", "patch", "delete"];

export function extract(spec, file) {
  const rows = [];
  const globalSec = spec.security ?? [];
  for (const [p, item] of Object.entries(spec.paths ?? {})) {
    for (const m of METHODS) {
      const op = item?.[m];
      if (!op) continue;
      const sec = op.security ?? globalSec;
      const scopes = [...new Set(sec.flatMap((s) => Object.values(s).flat()))].sort();
      const tokenTypes = [...new Set(sec.flatMap((s) => Object.keys(s)))].sort();
      rows.push({
        app: file.replace(/\.json$/, ""),
        method: m.toUpperCase(),
        path: p,
        summary: (op.summary ?? op.operationId ?? "").replace(/\s+/g, " ").trim(),
        scopes,
        token_types: tokenTypes,
        deprecated: Boolean(op.deprecated),
      });
    }
  }
  return rows;
}

export function load(docsDir, apps) {
  const dir = path.join(docsDir, "apps");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const pick = apps ? files.filter((f) => apps.includes(f.replace(/\.json$/, ""))) : files;
  return pick.flatMap((f) => extract(JSON.parse(readFileSync(path.join(dir, f), "utf8")), f));
}

export function toMarkdown(rows) {
  const byApp = new Map();
  for (const r of rows) (byApp.get(r.app) ?? byApp.set(r.app, []).get(r.app)).push(r);
  const out = [];
  for (const [app, list] of byApp) {
    out.push(`### ${app} (${list.length} operations)`, "", "| Method | Path | Summary | Scopes | Token |", "| --- | --- | --- | --- | --- |");
    for (const r of list) {
      out.push(`| ${r.method}${r.deprecated ? " (deprecated)" : ""} | \`${r.path}\` | ${r.summary.replace(/\|/g, "\\|")} | ${r.scopes.join(", ") || "—"} | ${r.token_types.join(", ") || "—"} |`);
    }
    out.push("");
  }
  return out.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [docsDir, ...rest] = process.argv.slice(2);
  if (!docsDir || !existsSync(path.join(docsDir, "apps"))) { console.error("usage: ghl-api-coverage.mjs <highlevel-api-docs> [--json] [--apps a,b]"); process.exit(2); }
  const ai = rest.indexOf("--apps");
  const apps = ai >= 0 ? rest[ai + 1].split(",") : null;
  const rows = load(docsDir, apps);
  process.stdout.write(rest.includes("--json") ? JSON.stringify(rows, null, 2) + "\n" : toMarkdown(rows));
}
