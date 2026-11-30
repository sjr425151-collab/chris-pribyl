import { test } from "node:test";
import assert from "node:assert/strict";
import { perMinute, tenantMonth, maxMinutes, report, C } from "./economics-reconciliation.mjs";

test("per-minute reconciliation: components sum to the reported ≈ $0.086", () => {
  const pm = perMinute();
  assert.ok(Math.abs(pm.engine + pm.tts + pm.llm + pm.telephony - pm.subtotal) < 1e-12);
  assert.ok(pm.total > 0.085 && pm.total < 0.086);
});
test("itemized lines sum to the total and margin is consistent", () => {
  const t = tenantMonth({ minutes: 300, tenants: 50 });
  assert.ok(Math.abs(t.lines.reduce((s, l) => s + l[1], 0) - t.total) < 1e-9);
  assert.ok(Math.abs(t.margin - (C.price.v - t.total) / C.price.v) < 1e-12);
});
test("threshold is the largest minute count meeting 80%", () => {
  const m = maxMinutes({ tenants: 50 });
  assert.ok(tenantMonth({ minutes: m, tenants: 50 }).margin >= 0.8);
  assert.ok(tenantMonth({ minutes: m + 1, tenants: 50 }).margin < 0.8);
});
test("more tenants never lowers the threshold (fixed costs are shared)", () => {
  assert.ok(maxMinutes({ tenants: 100 }) >= maxMinutes({ tenants: 50 }));
});
test("report is deterministic", () => assert.equal(report(), report()));
