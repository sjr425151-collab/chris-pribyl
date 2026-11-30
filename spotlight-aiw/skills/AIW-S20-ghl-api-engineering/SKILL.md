---
name: aiw-ghl-api-engineering
description: Look up what the GoHighLevel API can and cannot do, and validate AIW request payloads against GHL's official OpenAPI specs offline. Use before writing any GHL API integration, when a GHL request fails, or when asked whether something can be automated in GHL. Not for UI-only GHL features (workflows, snapshot pushes), which have runbooks instead.
---

# AIW-S20: GHL API engineering

Spec: [`spec.json`](spec.json). Evidence: `evidence/ghl/api/coverage.md` (576 operations at a pinned commit).

## Answering "can the API do X?"
1. Search `evidence/ghl/api/coverage.md` for the path or summary. If it's absent, the answer is "not documented"; do not guess an endpoint.
2. Known hard limits (verified):
   - Workflows and pipelines are **read-only**.
   - A snapshot is applied **only** at `POST /locations/` via `snapshotId`.
   - There is no call-forwarding API.
   - Creating sub-accounts requires the Founder plan.
3. For behavior, check the help-center captures in `evidence/ghl/{pricing,snapshots,agents}/`. Sandbox results always win over documentation.

## Validating a payload
```js
import { validateRequest } from "tools/openapi-validate.mjs";
validateRequest("voice-ai", "POST", "/voice-ai/agents", body) // → [] when it conforms
```
Wrong types, bad enums, unknown fields and undocumented operations are all rejected.

## Refreshing the specs
Clone `https://github.com/GoHighLevel/highlevel-api-docs`, copy the needed `apps/*.json` into `vendor/ghl-openapi/`, then update `SOURCE.md` and `MANIFEST.sha256`. Regenerate coverage with `node tools/ghl-api-coverage.mjs <clone>` and run `npm run check`. A change that breaks compiled payloads is a **finding**: record it and do not patch around it.

## Rules
Keep tokens out of the repository and logs; they go in the secret store. Use a location-scoped token unless the operation needs agency access. Respect the rate limits (100 requests per 10 s, 200,000 per day per location).
