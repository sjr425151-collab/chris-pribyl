// OFFLINE tests of commercial event processing against the local GHL stub. GHL Payments behavior (status/amount
// semantics, trigger payloads) is verified only by live sandbox tests T-PAY-L1..L6 (docs/13 §5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startStub } from "../../AIW-S11-autonomous-provisioning/scripts/ghl-stub.mjs";
import { openStore, recordElection, processPaymentHint, processFailureHint, normStatus, toCents } from "./payment-events.mjs";

const SELLER = "loc_seller";
const TENANT = "evs_t0test";
const okTx = (over = {}) => ({ _id: "txn_ok_0001", altId: SELLER, altType: "location", contactId: "ct_payer", amount: 495, currency: "USD", status: "succeeded", liveMode: false, amountRefunded: 0, createdAt: "2026-11-30T10:05:00Z", updatedAt: "2026-11-30T10:05:05Z", ...over });
const contacts = { ct_payer: { id: "ct_payer", customFields: [{ key: "aiw_tenant_id", value: TENANT }] }, ct_other: { id: "ct_other", customFields: [] } };

async function env(transactions) {
  const stub = await startStub({ transactions, contacts });
  const dir = mkdtempSync(path.join(tmpdir(), "evs-pay-"));
  const store = openStore(dir);
  const api = async (method, p, { query } = {}) => { const u = new URL(stub.url + p); for (const [k, v] of Object.entries(query ?? {})) u.searchParams.set(k, v); const r = await fetch(u, { method, headers: { authorization: "Bearer t" } }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); };
  const cfg = { api, sellerLocationId: SELLER, sandbox: true, amountUnit: "dollars", expectedFirstChargeCents: 49500 };
  recordElection(store, { tenant_id: TENANT, contact_id: "ct_payer", name: "Synthetic Owner", email: "owner@example.com", role: "owner", terms_version: "test-fixture", at: "2026-11-30T10:00:00Z" });
  return { stub, store, cfg, done: async () => { await stub.close(); rmSync(dir, { recursive: true, force: true }); } };
}

test("T-PAY-01 verified test-mode payment after election → authorization record", async () => {
  const e = await env({ txn_ok_0001: okTx() });
  try {
    const r = await processPaymentHint({ transactionId: "txn_ok_0001" }, e.store, e.cfg);
    assert.equal(r.status, "authorized");
    assert.match(r.authorization.authorization_id, /^EVS-AUTH-[0-9A-F]{12}$/);
    assert.equal(r.authorization.tenant_id, TENANT);
  } finally { await e.done(); }
});

test("T-PAY-02 duplicate and concurrent hints authorize exactly once", async () => {
  const e = await env({ txn_ok_0001: okTx() });
  try {
    const rs = await Promise.all([1, 2, 3].map(() => processPaymentHint({ transactionId: "txn_ok_0001" }, e.store, e.cfg)));
    assert.equal(rs.filter((r) => r.status === "authorized").length, 1);
    assert.equal(rs.filter((r) => r.status === "duplicate").length, 2);
  } finally { await e.done(); }
});

test("T-PAY-03 fails closed: unverified amount unit, wrong amount, pending, refunded, live in sandbox, other location", async () => {
  const cases = {
    unit: [okTx({ _id: "txn_c1" }), { amountUnit: "unverified" }, /amount unit/],
    amount: [okTx({ _id: "txn_c2", amount: 100 }), {}, /≠ expected/],
    pending: [okTx({ _id: "txn_c3", status: { value: "pending" } }), {}, /not succeeded/],
    ambiguous: [okTx({ _id: "txn_c4", status: { foo: 1 } }), {}, /ambiguous/],
    refunded: [okTx({ _id: "txn_c5", amountRefunded: 495 }), {}, /refunds/],
    live: [okTx({ _id: "txn_c6", liveMode: true }), {}, /non-test transaction/],
    location: [okTx({ _id: "txn_c7", altId: "loc_other" }), {}, /another location/],
    unlinked: [okTx({ _id: "txn_c8", contactId: "ct_other" }), {}, /not linked/],
  };
  const txs = Object.fromEntries(Object.values(cases).map(([t]) => [t._id, t]));
  const e = await env(txs);
  try {
    for (const [name, [t, over, re]] of Object.entries(cases)) {
      const r = await processPaymentHint({ transactionId: t._id }, e.store, { ...e.cfg, ...over });
      assert.equal(r.status, "rejected", name);
      assert.ok(r.reasons.some((x) => re.test(x)), `${name}: ${r.reasons}`);
    }
  } finally { await e.done(); }
});

test("T-PAY-04 spoofed hint tenant and payment before election are rejected", async () => {
  const e = await env({ txn_ok_0001: okTx(), txn_early: okTx({ _id: "txn_early", createdAt: "2026-11-30T09:00:00Z" }) });
  try {
    assert.match((await processPaymentHint({ transactionId: "txn_ok_0001", tenant_id: "evs_tother" }, e.store, e.cfg)).reasons.join(), /spoof/);
    assert.match((await processPaymentHint({ transactionId: "txn_early" }, e.store, e.cfg)).reasons.join(), /precedes/);
  } finally { await e.done(); }
});

test("T-PAY-05 verified failure/refund revokes immediately; unconfirmed failure does not", async () => {
  const e = await env({ txn_ok_0001: okTx() });
  try {
    await processPaymentHint({ transactionId: "txn_ok_0001" }, e.store, e.cfg);
    assert.equal((await processFailureHint({ type: "payment_failed", tenant_id: TENANT }, e.store, e.cfg)).status, "not_confirmed");
    e.stub.db.transactions.txn_ok_0001.amountRefunded = 495;
    const r = await processFailureHint({ type: "refund", tenant_id: TENANT }, e.store, e.cfg);
    assert.equal(r.status, "revoke");
    assert.equal(r.plan.kind, "revocation");
    assert.ok(e.store.s.authorizations[TENANT].revoked_at);
    assert.equal((await processFailureHint({ type: "refund", tenant_id: TENANT }, e.store, e.cfg)).status, "no_active_authorization");
  } finally { await e.done(); }
});

test("normalizers are strict", () => {
  assert.equal(normStatus("Succeeded"), "succeeded");
  assert.equal(normStatus({ value: "succeeded" }), "succeeded");
  assert.equal(normStatus(5), null);
  assert.equal(toCents(495, "dollars"), 49500);
  assert.equal(toCents(49500, "cents"), 49500);
  assert.equal(toCents(495, "unverified"), null);
  assert.equal(toCents("495", "dollars"), null);
});

test("T-PAY-06 a rejected (spoofed) hint does not burn the transaction; the valid hint still authorizes", async () => {
  const e = await env({ txn_ok_0001: okTx() });
  try {
    assert.equal((await processPaymentHint({ transactionId: "txn_ok_0001", tenant_id: "evs_tother" }, e.store, e.cfg)).status, "rejected");
    assert.equal((await processPaymentHint({ transactionId: "txn_ok_0001" }, e.store, e.cfg)).status, "authorized");
    assert.equal((await processPaymentHint({ transactionId: "txn_ok_0001" }, e.store, e.cfg)).status, "duplicate");
  } finally { await e.done(); }
});

test("T-PAY-07 unreadable transaction is rejected and retryable", async () => {
  const e = await env({});
  try {
    assert.match((await processPaymentHint({ transactionId: "txn_missing" }, e.store, e.cfg)).reasons.join(), /read failed/);
    assert.equal((await processPaymentHint({ transactionId: "txn_missing" }, e.store, e.cfg)).status, "rejected");
  } finally { await e.done(); }
});
