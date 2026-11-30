import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { monthlyCost, breakEvenMinutes, trialCost, implementationCost, report, paymentFee } from "./unit-economics.mjs";

const a = JSON.parse(readFileSync(new URL("./unit-economics.assumptions.json", import.meta.url), "utf8"));

test("payment fee is pct + fixed", () => {
  assert.equal(Math.round(paymentFee(a, 499) * 100), 1477);
});

test("monthly cost is monotonic in minutes", () => {
  for (const k of Object.keys(a.stacks)) {
    assert.ok(monthlyCost(a, k, 1000).total > monthlyCost(a, k, 100).total);
  }
});

test("break-even minutes keep cost within target and one more minute exceeds it", () => {
  for (const k of Object.keys(a.stacks)) {
    const m = breakEvenMinutes(a, k);
    if (m === 0) continue;
    assert.ok(monthlyCost(a, k, m).total <= a.targets.monthly_direct_cost_max_usd + 1e-9);
    assert.ok(monthlyCost(a, k, m + 1).total > a.targets.monthly_direct_cost_max_usd);
  }
});

test("costs are positive and finite", () => {
  for (const k of Object.keys(a.stacks)) {
    for (const c of [trialCost(a, k), implementationCost(a, k), monthlyCost(a, k, 300)]) {
      assert.ok(Number.isFinite(c.total) && c.total > 0);
    }
  }
});

test("report is deterministic", () => {
  assert.equal(report(a), report(a));
});
