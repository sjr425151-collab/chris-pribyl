# 15 — Founder Setup Procedure (AUTH-002 prerequisites)

**Purpose:** take you, screen by screen, from today's state to an activated, isolated sandbox. **Nothing here touches Spotlight's production location, its CRM data, its workflows or the official number (616) 345-5540.**

**Sources:** UI paths come from the captured GHL help pages (`evidence/ghl/*`, modified dates shown there) and Stripe's official docs. GHL changes its UI often: if a screen differs, **stop and tell me what you see**. Do not improvise.

**Never paste a token, key or password into the chat.** Step 7 uses a secure form that stores the credential directly on the environment. I never see its value.

| Step | Time | Spend |
| --- | --- | --- |
| 1–3 Inventory and availability checks | 10 min | $0 |
| 4 Master build sub-account | 5 min | $0 |
| (engineering-guided) SNAP-001 build in master | 1–2 days, mostly UI work with my runbook | $0 |
| 5 t0 sub-account from SNAP-001 | 5 min | $0 |
| 6 Private Integration Token | 5 min | $0 |
| 7 Secure credential submission | 2 min | $0 |
| 8 Wallet settings | 5 min | $0 (top-ups only when usage happens) |
| 9 Final authorization confirmation | 2 min | — |

---

## Step 1: Existing sub-account inventory (FD-028)

1. Log in to GHL as the **Agency Admin**. Make sure you're in **Agency View**: the left menu shows *Sub-Accounts*, *Account Snapshots* and *Settings*.
2. Click **Sub-Accounts** in the left menu. The list shows every sub-account the agency holds.
3. Count them. On Starter the limit is **3** (`pricing/www-pricing`).
4. **Tell me:** the number of sub-accounts, and for each one a role label only (for example "Spotlight production"). No IDs or client data are needed.

**Continue only if** at least **2 slots are free**. If not, stop: we decide together which test asset to retire, or the sandbox waits.

## Step 2: Voice AI availability on Starter

1. Open the **Spotlight production** sub-account only to **look**: switch to it from the account switcher at the top left. **Change nothing.**
2. In the left menu, look for **AI Agents → Voice AI** (`agents/va-create`: "Go to AI Agents → Voice AI. Open the Agent List tab").
3. **Tell me:** whether the *Voice AI* menu and the **+ Create Agent** button are present. **Do not click Create.** If there is an upgrade prompt or a lock icon, tell me its exact wording.

## Step 3: Snapshot availability on Starter

1. Return to **Agency View**.
2. Click **Account Snapshots** in the left menu (`snapshots/creating-snapshots`).
3. **Tell me:** whether the page opens and a **+ Create New Snapshot** button is visible. **Do not create one yet.** If you see an upgrade prompt or a permission error, tell me the wording. Snapshot actions need "Create Snapshots" and "Share/Import Snapshots" permissions (`snapshots/overview`), which an Agency Admin has.

**Stop if** either Voice AI or Snapshots is unavailable on Starter. That changes the plan, and an upgrade would need a separate Founder decision.

## Step 4: Create the master build sub-account

1. In **Agency View → Sub-Accounts**, use the add/create sub-account control. If the screen differs from the help page, tell me what you see.
2. Create a **blank** sub-account, with no snapshot:
   - **Name:** `EVS | MASTER | SNAP-001`
   - **Business details:** fictional test data only (e.g. "EverStaff Master Build", a `+1 555-01xx` style number). **Never** real customer data.
   - **Time zone:** America/Detroit
3. Confirm it appears in the Sub-Accounts list.
4. **Tell me:** "Master created". Then we run the **SNAP-001 build runbook** together (`snapshots/SLM-AIW-SNAP-001/manifest.json`: workflows, the AIW Leads pipeline, fields, tags, the calendar shell). After that, create the snapshot: **Agency View → Account Snapshots → + Create New Snapshot**, source `EVS | MASTER | SNAP-001`, name `SLM-AIW-SNAP-001 v0.1.0`.

## Step 5: Create the isolated t0 sub-account from SNAP-001

Do this only after the snapshot exists.

1. **Agency View → Account Snapshots.**
2. Next to `SLM-AIW-SNAP-001 v0.1.0`, click the blue **Create New Account (+)** button (`snapshots/subaccount-from-snapshot`).
3. Enter:
   - **Name:** `EVS | Spotlight | t0`
   - **Details:** Spotlight Marketing's name is fine, but use a **test** contact phone, **not** (616) 345-5540.
   - **Time zone:** America/Detroit
4. Click **Add Sub-Account**. The snapshot loads into the new account.
5. **Tell me:** "t0 created", plus how many workflows the t0 Automation list shows. I check this against the manifest.

## Step 6: Create the least-privilege Private Integration Token for t0

1. Switch into **`EVS | Spotlight | t0`**. Check the account name at the top left; it must be t0.
2. Go to **Settings → Private Integrations** (`pricing/private-integrations`: "Navigate to Settings > Private Integrations. Click Create New Integration.").
3. Click **Create New Integration**.
   - **Name:** `EverStaff sandbox executor (t0)`
   - **Description:** `AUTH-002 sandbox only, expires at sandbox end`
4. Select **only** the scopes below. Leave everything else unchecked.

| Scope | Why | Phase |
| --- | --- | --- |
| `locations.readonly` | Read the sub-account | A |
| `locations/customValues.readonly`, `locations/customValues.write` | Business values, entitlement gate | A |
| `locations/customFields.readonly` | Resolve extraction fields | A |
| `workflows.readonly` | Resolve snapshot workflow IDs | A |
| `voice-ai-agents.readonly`, `voice-ai-agents.write` | Front Desk agent | A |
| `voice-ai-agent-goals.readonly`, `voice-ai-agent-goals.write` | Agent actions | A |
| `voice-ai-dashboard.readonly` | Call logs (evaluation, monitoring, spend) | A |
| Knowledge-base read/write scopes (whatever the UI names them) | KB + FAQs. **Not named in GHL's API docs (OPEN-024): tell me the labels you see** | A |
| `conversation-ai.readonly`, `conversation-ai.write` | Dormant bots for the expansion tests | A |
| `contacts.readonly` | Confirm expansion leaves records untouched | A |
| `phonenumbers.read`, `phonenumbers.write` | **Add only at step S5** (number purchase), then remove `write` | B |
| `payments/transactions.readonly` | Billing verification | C (after FD-029/FD-034) |

5. Click **Create**. GHL shows the token **once**. Keep that tab open for step 7. **Do not copy it into chat, email, notes or a file.**

## Step 7: Secure credential submission

1. In this chat, write only: **"t0 token ready"**.
2. I then open a **secure credential form** for host `services.leadconnectorhq.com`. It is the environment's own mechanism. The value is stored on the environment, injected by the network proxy, and **never visible to me or written to the repository**.
3. Paste the token into that form. It is sent as `Authorization: Bearer <token>`. Save it.
4. I run a **read-only** check (`GET /locations/{t0}`) and report the result. If anything other than t0 answers, I stop and we revoke the token.
5. **Rotation and revocation:** **Settings → Private Integrations → select the integration → Rotate and expire this token now**, or **Delete** from the three-dot menu (`pricing/private-integrations`).

## Step 8: Wallet balance and auto-recharge settings

These are agency-level: the wallet and payment method belong to the **agency** (`pricing/wallet-auto-recharge`).

1. In **Agency View**, click **Settings → Billing → Wallet & Transactions**.
2. **Tell me** the current wallet balance. Only the number.
3. **Auto Recharge cannot be disabled** (V). Set it as low as GHL allows:
   - **"Auto recharge with"**: the **smallest** amount offered.
   - **"when balance is lower than"**: the **smallest** threshold offered.
4. **Disable Smart Adjustment**: on the Auto Recharge controls, open the **three-dot menu → Disable Auto-update → Yes**. This stops GHL raising the top-up amount by itself (for example $200 → $500), and it does **not** stop auto-recharge.
5. **Tell me** the chosen amount and threshold.

**Note:** a top-up is a prepayment into Spotlight's wallet, not sandbox consumption. The $50 cap and the $35 hard stop apply to consumption (`tools/sandbox-meter.mjs`). You give me wallet readings at checkpoints S4, S5 and S6 and at the end.

## Step 9: Final authorization confirmation

Reply with this statement, filled in. It contains nothing secret:

> AUTH-002 activation: sub-accounts in use before setup = __ (roles: __). Voice AI available on Starter: yes/no. Snapshots available on Starter: yes/no. Created: `EVS | MASTER | SNAP-001`, `EVS | Spotlight | t0`. t0 token submitted through the secure form with the phase-A scopes. Wallet balance $__; auto-recharge $__ at $__; Smart Adjustment disabled. I authorize execution of docs/13 §4 steps S3–S6 and S8 on t0 only, with a $50 cap including one test number, a $35 hard stop, and calls only between Spotlight-owned phones. Not authorized: production location changes, the official number, A2P, live payments, upgrades.

I then execute **only** that scope and stop at the next boundary: S7 billing, which needs FD-029/FD-034.

---

## A. Stripe test environment (FD-029; separate from steps 1–9)

**Finding (V):**
- Stripe allows up to **five isolated sandboxes per account**, each with its own keys, data and access (Stripe docs: *Sandboxes*, *Manage sandboxes*).
- GHL connects Stripe through **"Connect with Stripe"**, where you log in to "the Stripe account you want to connect" (`billing/connect-stripe`).
- Stripe states that a **Connect platform cannot connect to sandboxes**.

So GHL may only connect a real account, and use that account's test mode.

| Option | How | Isolation from the portal | Status |
| --- | --- | --- | --- |
| **A. Separate sandbox** in Spotlight's existing Stripe account (preferred) | Stripe Dashboard → account picker → **Switch to sandbox → Create sandbox** → name `EverStaff GHL test`, **Copy live account OFF**. Then in t0: **Payments → Integrations → Connect with Stripe** and see whether the sandbox can be chosen | Complete: separate keys, objects, webhooks | **Try first.** If GHL's flow offers only the live account, **stop: do not connect it** |
| **B. A new Stripe account inside Spotlight's Stripe organization**, used in test mode only and never activated for live charges | Stripe Dashboard → organization → add account `EverStaff (test only)`; do not complete live activation; connect to t0 | Complete | **Needs a decision (FD-034).** It is not a production merchant account while it stays unactivated, but you must agree to that reading |
| C. Spotlight's live Stripe account in test mode | — | **Not acceptable.** It connects GHL to the production merchant account, and the portal's sandbox and reconciliation could be affected | Rejected |

Whichever option is used, **never** use the portal's sandbox ("Spotlight Client Portal - Development"), its keys or its webhook destinations.

## E. Manual emergency suspension (independent of all AIW tooling)

If the Ops Monitor and the `suspend-cli.mjs` command are unavailable, suspend a tenant directly in GHL:

1. Switch to the tenant sub-account (t0).
2. **AI Agents → Voice AI → agent → Deploy** tab: remove the number assignment. Calls then fall to native routing: voicemail plus the fallback workflow.
3. **Conversation AI**: set each EverStaff bot to **Off**.
4. **Settings → Custom Values**: set `aiw_plan` to `trial` and `aiw_entitlement` to `none`.
5. Place one call to the number and confirm that voicemail answers. Then tell me, so the incident is recorded.
