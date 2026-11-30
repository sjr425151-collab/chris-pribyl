# Commercial Decision Register (CDR)

Commercial decisions are **Founder-only**. Agents record options, evidence and recommendations here; the Founder sets the status.

| ID | Title | Status | Date |
| --- | --- | --- | --- |
| CDR-001 | Commercial baseline adopted as **unvalidated engineering targets** | Proposed | 2026-11-30 |
| CDR-002 | Included monthly usage allowance and overage policy | **Planning assumption only** (DIR-003 §5): no binding allowance until t0 measured data | 2026-11-30 |
| CDR-003 | No-card trial with explicit-authorization conversion | Proposed (recommendation) | 2026-11-30 |
| CDR-004 | Payment-fee reduction (ACH / annual prepay option) | Proposed (option) | 2026-11-30 |
| CDR-005 | Trial clock starts at activation, not sign-up | Proposed (recommendation) | 2026-11-30 |
| CDR-006 | Trial channel scope: voice-first | Proposed (recommendation) | 2026-11-30 |

---

## CDR-001
Trial 30 days free; $495 implementation; $499/month; self-service for eligible customers; no automatic paid conversion. Economic targets (trial ≤ $50, implementation ≤ $200, monthly direct ≤ $99.80, margin ≥ 80%, labor 15/60 min, conversion ≥ 30%, self-service ≥ 80%) are **design constraints**, never claims. Source: AUTH-001.

## CDR-002
**Usage allowance (links FD-006)**
*Evidence:* [07 F-ECO-1](../docs/07-unit-economics.md#3-findings): a pay-per-minute stack keeps cost ≤ $99.80 only up to ≈ 450–535 customer minutes/month (E, unverified inputs).
*Options:* (a) unlimited — rejected on margin; (b) **≈ 400 included minutes + transparent per-minute overage**; (c) tiers (e.g. 400 / 1,000 / 2,500 minutes) at different prices; (d) degrade to message-taking above the allowance.
*Recommendation:* (b) at launch, with (c) once P5 shows the real usage distribution. Re-run the model after P1.

## CDR-003
**No-card trial (links FD-019)**
*Options:* (a) **no card at sign-up**: lower friction, no surprise charges, fully meets CR-BIL-01, higher abuse risk handled by caps and verification; (b) card on file with explicit pre-authorization: better abuse control, more friction, higher risk of looking like auto-conversion.
*Recommendation:* (a), with identity verification and hard caps; revisit if abuse exceeds threshold.

## CDR-004
**Payment fees**
Card fees ≈ $14.77/month per tenant (U). Options: ACH (Stripe ACH is much cheaper than cards, U), annual prepay discount. Recommendation: offer ACH at checkout; decide the annual offer after P5.

## CDR-005
**Trial clock**
Starting at activation (first live answer) avoids penalizing customers for setup delays such as forwarding. Cost risk is bounded by caps and an activation deadline (unactivated trials expire after 14 days).

## CDR-006
**Voice-first trial (links FD-004)**
SMS requires the tenant's own A2P registration (fees ≈ $25 one-time, U; approval takes days to weeks). Recommendation: the trial covers voice answering + owner notifications (email, and SMS to the **owner** only, from Spotlight's transactional channel if counsel and the registration allow — otherwise email/app). Customer-facing SMS starts after paid conversion and A2P approval.

## CDR-007
**Scale dependency of the 80% margin** (docs/14). **Corrected by DIR-004 (superseded wording below).** Contribution margin is ≈ 85% at 300 minutes at any volume. Operating margin, after ≈ $445/month of incremental shared fixed cost, reaches 80% at ≈ 15–25 tenants depending on usage. Original, incorrect wording:
- On the Founder plan, the 80% target is reached at ≈ 25+ paying tenants with typical usage.
- It is not reachable at 10 tenants even with zero minutes.
- Implication: plan the upgrade timing (docs/13 §9) and the pilot pricing together. Status: Finding, for Founder awareness.
