// Validates a request body against the request schema of an operation in a vendored GHL OpenAPI spec.
// Offline and deterministic. It proves conformance to GHL's *published* contract, not runtime acceptance.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSchema } from "./validate-skills.mjs";

const VENDOR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "vendor", "ghl-openapi");
const cache = new Map();

export function loadSpec(app) {
  if (!cache.has(app)) cache.set(app, JSON.parse(readFileSync(path.join(VENDOR, `${app}.json`), "utf8")));
  return cache.get(app);
}

/** Returns the JSON request schema for (app, METHOD, path), or throws if the operation is not documented. */
export function requestSchema(app, method, opPath) {
  const spec = loadSpec(app);
  const op = spec.paths?.[opPath]?.[method.toLowerCase()];
  if (!op) throw new Error(`undocumented operation: ${app} ${method} ${opPath}`);
  return { spec, schema: op.requestBody?.content?.["application/json"]?.schema ?? null };
}

/** Validates body; returns an array of error strings (empty = conforms). Unknown fields are reported too. */
export function validateRequest(app, method, opPath, body) {
  const { spec, schema } = requestSchema(app, method, opPath);
  if (!schema) return body && Object.keys(body).length ? [`${method} ${opPath}: operation documents no JSON body`] : [];
  const errors = validateSchema(schema, body, spec, "$");
  // GHL schemas rarely set additionalProperties:false; flag undocumented top-level fields ourselves.
  const resolved = schema.$ref ? schema.$ref.replace(/^#\//, "").split("/").reduce((o, k) => o[k], spec) : schema;
  for (const k of Object.keys(body ?? {})) if (resolved.properties && !(k in resolved.properties)) errors.push(`$: undocumented field "${k}"`);
  return errors.map((e) => `${app} ${method} ${opPath} ${e}`);
}
