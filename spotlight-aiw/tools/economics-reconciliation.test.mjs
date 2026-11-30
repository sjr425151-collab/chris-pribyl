import { test } from "node:test";
import assert from "node:assert/strict";
import { perMinute, directCosts, operatingPct, sharedFixed, trialCost, implementationNet, acquisition, cashSim, report, C } from "./economics-reconciliation.mjs";

test("per-minute components sum to the subtotal; total ≈ $0.0853", () => {
  const pm = perMinute();
  assert.ok(Math.abs(pm.engine + pm.tts + pm.llm + pm.telephony - pm.subtotal) < 1e-12);
  assert.ok(pm.total > 0.085 && pm.total < 0.086);
});

test("direct-cost lines sum to the total; CM is independent of tenant count", () => {
  const d = directCosts({ minutes: 300 });
  assert.ok(Math.abs(d.lines.reduce((s, l) => s + l[1], 0) - d.total) < 1e-9);
  assert.ok(Math.abs(d.cm - (C.price.v - d.total)) < 1e-9);
  assert.equal(directCosts({ minutes: 300 }).cmPct, d.cmPct);
});

test("operating margin = CM − shared fixed / tenants, and rises with volume", () => {
  const d = directCosts({ minutes: 300 });
  assert.ok(Math.abs(operatingPct(300, 10) - (d.cm - sharedFixed() / 10) / C.price.v) < 1e-12);
  assert.ok(operatingPct(300, 100) > operatingPct(300, 10));
  assert.ok(operatingPct(300, 1000) < d.cmPct);
});

test("acquisition: lower conversion and higher marketing never reduce CAC; payback consistent", () => {
  const a = acquisition({ conversion: 0.3, marketingPerTrial: 25 }), b = acquisition({ conversion: 0.1, marketingPerTrial: 25 }), c = acquisition({ conversion: 0.3, marketingPerTrial: 150 });
  assert.ok(b.net > a.net && c.net > a.net);
  if (c.net > 0) assert.ok(Math.abs(c.paybackMonths - c.net / directCosts({ minutes: 300 }).cm) < 1e-9);
  assert.ok(Math.abs(a.gross - (trialCost().total + 25) / 0.3) < 1e-9);
  assert.ok(Math.abs(a.net - (a.gross - implementationNet().net)) < 1e-9);
});

test("cash simulation conserves cash (sum of flows = end balance) and is deterministic", () => {
  const p = { trialsPerMonth: 10, conversion: 0.3, churn: 0.03, marketingPerTrial: 25 };
  const r = cashSim(p);
  assert.ok(Math.abs(r.rows.reduce((s, x) => s + x.flow, 0) - r.end) < 1e-6);
  assert.deepEqual(cashSim(p), r);
  assert.equal(report(), report());
});
