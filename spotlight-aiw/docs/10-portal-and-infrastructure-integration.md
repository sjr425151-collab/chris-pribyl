# 10 — Client Portal and Existing Infrastructure Integration Strategy

> **Partly superseded (2026-11-30, DIR-002 GHL-first):** where this document conflicts with [12 — GHL-First Implementation Direction](12-ghl-first-direction.md), document 12 wins. Retained for its principles (authority model, ownership rules, evaluation, isolation) and for history.

**Status:** Proposed. Based on **read-only** inspection on 2026-11-30 (no writes to any other repo or account). Portal references cite `spotlight-client-portal` docs; they are that project's IDs, not AIW's.

## 1. Inventory of existing infrastructure (Findings)

| System | What exists | Evidence |
| --- | --- | --- |
| **Client portal** (`spotlight-client-portal`, public repo) | Next.js 16 + Supabase + Stripe. Agreement → deposit → intake → preview approval → final payment → publication for **website** projects. Roles Owner/Admin/Sales/Client; invitation-only email OTP; staff MFA; RLS default-deny; append-only ledger; idempotent Stripe webhooks; domain events + notification outbox; tiered authorizations (0–4). **Nothing deployed; production launch not authorized**; code merges paused after a governance deviation (portal OI-168). | portal docs 01–08, CURRENT-STATE §1, §84 |
| Portal scope | "Autonomous AI agents" and "client CRM integrations" are **explicit MVP exclusions**. GHL is not integrated; it hosts the agency website and DNS. | portal 01 §4, 02 §2 |
| Supabase | One project visible to this session: `spotlight-client-portal-staging` (us-east-2). Portal docs also name a separate production project in another organization. | Supabase MCP list (metadata only) |
| Vercel | Team "Spotlight Marketing LLC" with one project, `spotlight-client-portal-staging` | Vercel MCP (metadata only) |
| Stripe | One sandbox account visible: "Spotlight Client Portal - Development", `livemode: false` | Stripe MCP (metadata only) |
| Cloudflare | No Workers | Cloudflare MCP |
| Resend | Connector requires reconnection (permission error) | OPEN-006 |
| **GoHighLevel / LeadConnector** | Production CRM; LC phone; official number (616) 345-5540; A2P 10DLC **Low Volume, Mixed** use case for Spotlight's own brand; chat widget "SLM \| WEBSITE CHAT"; WAVV for outbound sales dialing. **No GHL connector in this session.** | marketing-web docs/07 §1 (Founder-reported) |
| marketing-web GHL evidence | Widget loader behavior, consent payloads, CSP hosts (incl. `api.retellai.com` for Voice AI), A2P rules GC-1…GC-7, test-sub-account protocol (TS-01: stop if it costs money) | marketing-web technical/04, technical/07, docs/07 |

## 2. Integration principles

1. **AIW is a separate system with its own database, Stripe account (recommended) and auth.** It integrates with the portal through narrow, versioned contracts and never writes to the portal's database.
2. **GHL is the per-tenant operating substrate** (CRM, calendar, phone, SMS, A2P), with one sub-account per AIW tenant. Spotlight's **own** GHL location and A2P registration are never used for tenant traffic.
3. **Reuse patterns, not code paths.** AIW adopts the portal's proven patterns (idempotent webhook ingestion, outbox, append-only audit, integer cents, no agent-drafted legal text, isolation tests) in its own codebase.
4. Every integration is separately authorized at the tier it needs.

## 3. Portal integration options

| Option | Description | Portal changes | Fit | Recommendation |
| --- | --- | --- | --- | --- |
| **A. Separate product, link-out** | AIW has its own customer app (trial, dashboard, billing). The portal links to it, or nothing at first. | None | Fastest; zero portal risk; the portal is not live yet | **Recommended for P4–P6** |
| B. AIW as a portal "project type" | Model implementations as portal projects | New migrations, catalog version, contract bundles, legal review; the model is website-specific (preview SHA, domains) | Poor | Reject |
| C. Shared identity later | One sign-in across portal and AIW (OIDC/SSO) | Auth changes in the portal (Tier 2+); the portal is invitation-only with sign-up disabled | Good long-term UX | Defer to P8; FD-010 |
| D. Narrow read interface | The portal shows AIW status cards for customers who use both | A new read-only RPC/API in the portal, or the portal consumes a signed AIW status feed | Medium | Revisit after both systems are in production |

**Same-site caution (Finding):** any new `*.spotlight-marketing.co` host is same-site with the portal (portal TM-16). AIW's customer app should run on a **separate registrable domain**, or meet the portal's origin and `__Host-` cookie controls (FD-012).

## 4. Billing and Stripe

**Finding:** the portal's webhook processor quarantines Checkout sessions it did not create (`quarantined:unknown_checkout_session`) and defers foreign subscription invoices. Its daily reconciliation compares against Stripe. Sharing a Stripe account would put AIW events into the portal Owner's queues and could break portal reconciliation.

**Recommendation (FD-011):** a **separate Stripe account** for AIW (Stripe supports multiple accounts under one organization). Alternative: a shared account only with portal-owner approval of a separate webhook endpoint, a metadata namespace (`aiw_*`) and a portal change to ignore AIW objects — that change would itself need portal authorization.

**AIW billing design (Proposed):**
- The **trial creates no Stripe subscription** and asks for no card by default. Trial entitlements are internal.
- **Conversion = explicit authorization**: the customer reviews the order summary and terms (counsel-approved), ticks unchecked-by-default boxes, and starts a Stripe Checkout in `subscription` mode with a one-time $495 line item plus the recurring $499 price. If billing starts at go-live, the recurring item gets a trial period that ends at go-live acceptance (FD-007).
- Prices are created by the Founder in Stripe (Owner-only catalog rule, as in the portal); AIW references them by lookup key.
- Webhook ingestion copies the portal's design: raw-body signature check, durable insert by event ID before the 2xx, order-independent processing, livemode check, daily reconciliation.

## 5. GoHighLevel integration strategy

| Topic | Strategy |
| --- | --- |
| Tenant boundary | One GHL sub-account (location) per tenant, created by the provisioning service from a **sanitized AIW snapshot** (no Spotlight data, no live integrations) |
| Plan dependency | Sub-account creation and SaaS rebilling depend on Spotlight's GHL agency plan. Markup rebilling reportedly needs the $497 SaaS Pro plan (S) — FD-009 |
| API access | GHL agency/marketplace app with OAuth scopes limited to what each adapter needs; tokens stored per tenant; agency token only in the provisioning service |
| CRM | Contacts, tags, notes, opportunities written through the AIW gateway (idempotency keys; provenance tags `aiw:*`) |
| Calendar | GHL calendars per tenant; AM agent books through the API or GHL Voice AI's native booking action |
| Voice | Candidate A: GHL Voice AI agent per tenant, created via `/voice-ai/agents` (S); candidate B: external runtime (Retell) with custom functions calling GHL ([06 §6](06-provider-evaluation.md#6-preliminary-recommendation-proposed-to-be-confirmed-by-p1)) |
| Phone | LC Phone number per tenant (trial: a new number with conditional forwarding from the business line; **no porting** during trial) |
| SMS / A2P | Tenant's own brand and campaign registration in its sub-account, submitted only with the tenant's data and authorization (Tier 4 per action); opt-in methods must match the registration; no tenant traffic on Spotlight's campaign |
| Spotlight's own GHL | Untouched. The marketing-web rules (CW-06: Conversation AI over SMS **off** for Spotlight's widget) remain in force for Spotlight's own location |
| Testing | A dedicated GHL **test sub-account** for AIW (cost check first; stop if it costs money, per marketing-web TS-01) — needed for P1/P4 (FD-009) |

## 6. Other existing services

| Service | Use in AIW | Condition |
| --- | --- | --- |
| Vercel (Spotlight team) | Host the AIW control plane and app in **separate projects** from the portal | P2 authorization; no changes to portal projects |
| Supabase | **New, separate projects** for AIW staging and production | P2/P5 authorization; never the portal's projects |
| Sentry | AIW projects for errors and AI monitoring | When Sentry adoption is approved |
| Resend | Transactional email (owner notifications, receipts) on an AIW sending domain | Reconnect the connector; domain decision (FD-012) |

## 7. Required approvals for this strategy

FD-009 (GHL plan and test sub-account), FD-010 (portal relationship), FD-011 (Stripe account), FD-012 (domain). No portal change is proposed in the P1–P6 path.
