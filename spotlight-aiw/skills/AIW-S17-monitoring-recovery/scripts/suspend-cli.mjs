#!/usr/bin/env node
// Independently accessible emergency suspension (FD-033). It depends ONLY on the executor and the tenant's token.
// It does not depend on the Ops Monitor, its store or its schedule. If this tooling itself is unavailable, use the
// manual GHL UI runbook in docs/15 §E.
// Usage: GHL_TOKEN=<from secret store> node suspend-cli.mjs <tenant_id> <locationId> <voiceAgentId> "<reason>" [--base https://services.leadconnectorhq.com]
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execute } from "../../AIW-S11-autonomous-provisioning/scripts/executor.mjs";
import { compileSuspension } from "./drift-and-suspend.mjs";

const [tenantId, locationId, agentId, reason, flag, base] = process.argv.slice(2);
if (!tenantId || !locationId || !agentId || !reason || !process.env.GHL_TOKEN) {
  console.error("usage: GHL_TOKEN=… suspend-cli.mjs <tenant_id> <locationId> <voiceAgentId> <reason> [--base url]");
  process.exit(2);
}
const plan = compileSuspension(tenantId, reason);
const ledgerDir = mkdtempSync(path.join(tmpdir(), "evs-suspend-")); // fresh ledger: suspension never depends on prior state
const res = await execute(plan, {
  baseUrl: flag === "--base" ? base : "https://services.leadconnectorhq.com",
  token: process.env.GHL_TOKEN, tenantId, ledgerDir, locationId, backoffMs: 500,
  refsSeed: { "voiceAgent.id": agentId },
}).catch((e) => ({ error: e.message }));
console.log(JSON.stringify({ tenantId, suspended: !res.error, error: res.error ?? null, ledgerDir }, null, 2));
process.exit(res.error ? 1 : 0);
