// EverStaff commercial event processor (FD-032, ADR-014). GHL Payments → AIW authorization record.
// The inbound webhook (a GHL "Payment Received" workflow → Webhook action) is an UNTRUSTED HINT. The truth comes
// from re-reading the transaction through the GHL API, and expansion runs only from a record built here.
// Fails closed on anything undocumented: the transaction status/amount semantics are not pinned by GHL's
// spec (status is typed "object" with example "succeeded"; amount units are not stated) until live test T-PAY-L1.
import { openSync, closeSync, writeFileSync, readFileSync, existsSync, mkdirSync, renameSync, unlinkSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { checkAuthorization, compileRevocation } from "../../AIW-S11-autonomous-provisioning/scripts/compile-expansion.mjs";

export const PRICES = { implementation_cents: 49500, recurring_cents: 49900 };

/** Normalizes GHL's transaction status (string or object) to a lowercase string, or null when ambiguous. */
export function normStatus(s) {
  if (typeof s === "string") return s.toLowerCase();
  if (s && typeof s === "object") for (const k of ["value", "status", "name"]) if (typeof s[k] === "string") return s[k].toLowerCase();
  return null;
}

/** Converts a GHL amount to cents. The unit MUST be configured from live evidence; "unverified" refuses. */
export function toCents(amount, unit) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return null;
  if (unit === "dollars") return Math.round(amount * 100);
  if (unit === "cents") return Math.round(amount);
  return null; // fail closed
}

class Store {
  constructor(dir) { this.dir = dir; mkdirSync(path.join(dir, "processed"), { recursive: true }); this.file = path.join(dir, "commercial.json"); this.s = existsSync(this.file) ? JSON.parse(readFileSync(this.file, "utf8")) : { elections: {}, authorizations: {}, revocations: [] }; }
  save() { writeFileSync(`${this.file}.tmp`, JSON.stringify(this.s, null, 2)); renameSync(`${this.file}.tmp`, this.file); }
  /** Atomic, cross-process claim of a transaction id: true only for the first claimant. */
  marker(id) { return path.join(this.dir, "processed", id.replace(/[^A-Za-z0-9_-]/g, "_")); }
  claim(id) { try { closeSync(openSync(this.marker(id), "wx")); return true; } catch (e) { if (e.code === "EEXIST") return false; throw e; } }
  /** A rejected hint must not burn the transaction: release so a later valid hint can be processed. */
  release(id) { try { unlinkSync(this.marker(id)); } catch {} }
}

export function openStore(dir) { return new Store(dir); }

/** Records the customer's explicit election (from the upgrade page). The election must precede payment. */
export function recordElection(store, { tenant_id, contact_id, name, email, role, terms_version, at }) {
  store.s.elections[tenant_id] = { tenant_id, contact_id, name, email, role, terms_version, at };
  store.save();
}

/**
 * Processes one payment hint. Returns {status: "authorized"|"duplicate"|"rejected", reasons?, authorization?}.
 * cfg: { api(method, path, {query}), sellerLocationId, sandbox:boolean, amountUnit:"dollars"|"cents"|"unverified",
 *        expectedFirstChargeCents (e.g. 49500 when the first $499 is deferred, 99400 when charged together) }
 */
export async function processPaymentHint(hint, store, cfg) {
  const txId = String(hint?.transactionId ?? "");
  if (!/^[A-Za-z0-9_-]{6,}$/.test(txId)) return { status: "rejected", reasons: ["hint has no valid transactionId"] };
  if (!store.claim(txId)) return { status: "duplicate" };
  const reasons = [];
  let tx;
  try { tx = await cfg.api("GET", `/payments/transactions/${txId}`, { query: { locationId: cfg.sellerLocationId, altId: cfg.sellerLocationId, altType: "location" } }); } catch (e) { store.release(txId); return { status: "rejected", reasons: [`transaction read failed: ${e.message}`] }; }
  if (tx.altId && tx.altId !== cfg.sellerLocationId) reasons.push("transaction belongs to another location");
  if (cfg.sandbox && tx.liveMode !== false) reasons.push("non-test transaction seen in the sandbox: stop (no live transactions authorized)");
  if (!cfg.sandbox && tx.liveMode !== true) reasons.push("test transaction outside the sandbox");
  const status = normStatus(tx.status);
  if (status !== "succeeded") reasons.push(`status is ${status ?? "ambiguous"}, not succeeded`);
  if (tx.currency !== "USD") reasons.push(`currency ${tx.currency}`);
  if ((tx.amountRefunded ?? 0) !== 0) reasons.push("transaction has refunds");
  const cents = toCents(tx.amount, cfg.amountUnit);
  if (cents === null) reasons.push(`amount unit ${cfg.amountUnit}: refusing until T-PAY-L1 pins it`);
  else if (cents !== cfg.expectedFirstChargeCents) reasons.push(`amount ${cents}¢ ≠ expected ${cfg.expectedFirstChargeCents}¢`);
  // Tenant comes from GHL data (the payer contact's aiw_tenant_id field in the seller CRM), never from the hint alone.
  const contact = tx.contactId ? (await cfg.api("GET", `/contacts/${tx.contactId}`)).contact : null;
  const tenant = contact?.customFields?.find((f) => f.key === "aiw_tenant_id")?.value ?? null;
  if (!tenant) reasons.push("payer contact is not linked to an EverStaff tenant");
  if (hint.tenant_id && tenant && hint.tenant_id !== tenant) reasons.push("hint tenant does not match the payer's tenant (possible spoof)");
  const election = tenant ? store.s.elections[tenant] : null;
  if (!election) reasons.push("no explicit customer election recorded");
  else if (Date.parse(election.at) > Date.parse(tx.createdAt)) reasons.push("payment precedes the customer's election");
  if (reasons.length) { store.s.revocations.push({ tx: txId, rejected: reasons, at: new Date().toISOString() }); store.save(); store.release(txId); return { status: "rejected", reasons }; }
  const auth = {
    authorization_id: `EVS-AUTH-${createHash("sha256").update(txId).digest("hex").slice(0, 12).toUpperCase()}`,
    product_id: "SLM-AIW-001", tenant_id: tenant, election: "workforce_upgrade",
    authorized_by: { name: election.name, email: election.email, role: election.role }, authorized_at: election.at, terms_version: election.terms_version,
    payment: { provider: "stripe" /* GHL Payments order form, Stripe connected */, reference: txId, status: "succeeded", ...PRICES, verified_via: "provider_api_read", verified_at: tx.updatedAt ?? tx.createdAt, livemode: tx.liveMode },
    revoked_at: null,
  };
  const errs = checkAuthorization(auth, tenant, { allowTestMode: cfg.sandbox });
  if (errs.length) { store.release(txId); return { status: "rejected", reasons: errs }; }
  store.s.authorizations[tenant] = auth;
  store.save();
  return { status: "authorized", authorization: auth };
}

/** Failure, cancellation or refund: verify through the API, then revoke immediately (event-driven, not on the 15-min interval). */
export async function processFailureHint(hint, store, cfg) {
  const tenant = hint?.tenant_id;
  const auth = tenant ? store.s.authorizations[tenant] : null;
  if (!auth || auth.revoked_at) return { status: "no_active_authorization" };
  const tx = await cfg.api("GET", `/payments/transactions/${auth.payment.reference}`, { query: { locationId: cfg.sellerLocationId, altId: cfg.sellerLocationId, altType: "location" } });
  const status = normStatus(tx.status);
  const refunded = (tx.amountRefunded ?? 0) > 0;
  const failed = ["failed", "refunded", "canceled", "cancelled", "disputed"].includes(status);
  if (!refunded && !failed && hint.type !== "subscription_cancelled_verified") return { status: "not_confirmed", reasons: [`transaction status ${status}`] };
  auth.revoked_at = new Date().toISOString();
  store.s.revocations.push({ tenant, authorization_id: auth.authorization_id, cause: hint.type, at: auth.revoked_at });
  store.save();
  return { status: "revoke", plan: compileRevocation(tenant, `${hint.type} (${auth.authorization_id})`) };
}
