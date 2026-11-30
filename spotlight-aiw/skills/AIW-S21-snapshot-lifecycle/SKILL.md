---
name: aiw-snapshot-lifecycle
description: Build, release and verify the Spotlight AI Workforce master GHL snapshots (SLM-AIW-SNAP-001/002/003) against their version-controlled manifests. Use when changing AIW workflows, pipelines, fields or tags, releasing a snapshot, or pushing updates to existing tenants. Not for business-specific values, which are set by API.
---

# AIW-S21: Snapshot development and lifecycle

Spec: [`spec.json`](spec.json). Design: `docs/12-ghl-first-direction.md` §4. Evidence: `evidence/ghl/snapshots/`.

## Facts that drive every step (verified)
- The API applies a snapshot only when it **creates** a sub-account.
- Loading into an existing sub-account is UI-only, with per-conflict Override/Skip; an Override cannot be undone.
- Snapshot versions have no revert.
- A refresh that removes workflow steps removes contacts waiting on them.
- Phone numbers, integrations, users, contacts and A2P never travel in a snapshot.

## Release procedure
1. Change assets **only** in the master build sub-account. Name them `AIW-<AREA> <Name>`, and start every workforce workflow with the `aiw_plan` gate.
2. Update `snapshots/<id>/manifest.json` in the same PR, then run `npm run validate`.
3. Refresh the snapshot in GHL. Read the Add/Update/Remove review: any **Remove** on a live workflow step stops the release and needs a redesign.
4. Create a fresh test tenant through the AIW-S11 executor, run read-back against the manifest, and run the S12 critical suite.
5. Push to live tenants (SNAP-002 channel) only after step 4 passes:
   - select assets explicitly
   - choose Skip on any tenant-customized conflict
   - never use "proceed without conflict check"
   - record the push in the release notes

## Expansion
Never load a snapshot to expand a trial into the full workforce. Use the entitlement gate (ADR-012).
