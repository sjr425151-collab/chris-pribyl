<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000005897-webhook-new-saas-plan-created
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000005897-webhook-new-saas-plan-created
- http_status: 200
- accessed: 2026-11-30T06:52:48.945Z
- sha256_raw: 56ce10c71397dff6e460daf91a8f67728906f6e0e9fda5e785511e6c15a2cdf2
- title: Webhook: New SaaS Plan Created : HighLevel Support Portal
- page_modified: Modified on: Wed, 12 Nov, 2025 at 9:56 AM

---

-
Webhook: New SaaS Plan Created : HighLevel Support Portal
-
-
-
-
-
-
-
-
Skip to main content
HighLevel Support Portal
-
Home
-
Knowledge base
-
Login
-
Sign up
-
- Home
- Knowledge base
- SaaS Configurator
- Saas Mode
-
...
- Knowledge base
- SaaS Configurator
- Saas Mode
- Webhook: New SaaS Plan Created
All
Articles
Recent Searches
Clear all
No recent searches
Popular Articles
Articles
View all
Topics
View all
Tickets
View all
Sorry! nothing found for
Webhook: New SaaS Plan Created
Modified on: Wed, 12 Nov, 2025 at 9:56 AM
Receive real-time notifications whenever a new SaaS plan is created in your HighLevel account. This webhook automatically delivers all the plan’s configuration details—features, pricing tiers, and add-ons—allowing you to streamline billing, analytics, and custom integrations without polling the API.
TABLE OF CONTENTS
- What is the New SaaS Plan Created Webhook?
- Key Benefits of Webhook: New SaaS Plan Created
- Payload Example
- Security Requirements
- Error Handling & Versioning
- Developer Resources
- Use Cases
- Frequently Asked Questions
What is the New SaaS Plan Created Webhook?
New SaaS Plan Created is an automated event trigger that fires as soon as a new SaaS plan is added to your HighLevel account. It returns a payload identical to the GET /plans endpoint, delivering detailed information including plan configuration, metadata, bundled features from the saasProducts array, pricing options from the prices array, and any optional add-ons from the addOns array. This feature is ideal for ensuring your billing systems, analytics tools, and third-party integrations remain up to date. For further technical details, please refer to the Developer Resources.
Whenever a new SaaS plan is added via the platform, this webhook triggers automatically. It returns the same structure as the GET /plans endpoint, giving you full visibility into:
- Plan configuration and metadata
- Included features via the saasProducts array
- Pricing details (e.g., monthly, yearly options) via the prices array
- Optional add-ons are included in the add-ons array
ENDPOINT: https://services.leadconnectorhq.com/saas/agency-plans/:companyId
Key Benefits of Webhook: New SaaS Plan Created
This webhook simplifies your operations by delivering plan details automatically as soon as they’re created.
- Automated Billing Sync: Keeps your billing platform current with new plan offerings.
- Real-Time Analytics: Enables immediate tracking of plan creation trends without manual data pulls.
- Seamless Integrations: Powers custom workflows and third-party tools with up-to-the-second plan configurations.
- Reduced API Load: Eliminates frequent polling of the GET /plans endpoint, improving performance.
Payload Example
Understanding the webhook structure helps you parse and process incoming data without guesswork.
POST /webhook/saas/agency-plans/:companyId { "id": "plan_12345", "name": "Professional Suite", "saasProducts": [ { "id": "prod_abc", "name": "CRM", "enabled": true }, { "id": "prod_def", "name": "Marketing Automation", "enabled": true } ], "prices": [ { "interval": "monthly", "amount": 49.99 }, { "interval": "yearly", "amount": 499.99 } ], "addOns": [ { "id": "addon_001", "name": "Extra Users", "price": 10 } ], "metadata": { "createdBy": "user_789", "createdAt": "2025-08-07T12:34:56Z" } }
Above: A sample payload showing plan identifiers, feature toggles, pricing tiers, and optional add-ons.
Security Requirements
Protect your endpoint by validating each webhook request.
HighLevel signs webhook payloads with an HMAC SHA256 signature included in the X-HighLevel-Signature header. By verifying this signature against your secret key, you can confirm the authenticity of each notification and safeguard against tampering.
Link: Webhook Security Best Practices
Error Handling & Versioning
Ensure robust processing by accounting for failures and future changes.
- Error Codes: Respond with HTTP 2xx for success. For non-2xx responses, HighLevel retries up to three times with exponential backoff.
- Rate Limits: Webhook events are rate-limited to 100 requests per minute per company.
- Versioning: The payload follows version v1. Future versions will increment the endpoint path (e.g., /v2/agency-plans). Always check the schemaVersion field to adapt to new formats.
Developer Resources
Find complementary guides and API references to expand your integration capabilities.
- Public API Endpoints for SaaS Configurator
- Guide to SaaS Plan Creation, Sales, and Customer Onboarding
- Workflow Action – Webhook
- Custom Webhook – LC Premium Action
Use Cases
- Billing integrations that need to reflect the latest available plans
- Custom analytics pipelines that track SaaS product offerings over time
- Automations or third-party syncs that require immediate updates on plan changes
Frequently Asked Questions
Q: How do I retrieve past plan creation events?
Use the GET /plans endpoint to list historical plans; webhooks only deliver new events.
Q: What happens if my endpoint returns HTTP 500?
HighLevel retries delivery up to three times with exponential backoff. Ensure your endpoint handles idempotency.
Q: Can I filter specific plan types from the webhook?
No, this webhook fires for all plan creations. Implement filtering logic in your receiver based on metadata or plan properties.
Q: Will I receive updates if a plan is modified?
No. For plan updates, subscribe to the separate Webhook: SaaS Plan Updated event.
Q: How should I handle schema changes?
Check the schemaVersion field in each payload and adjust parsing logic for new versions.
Q: How do I verify that the webhook is working correctly?
After setup, create a new SaaS plan to confirm that the webhook triggers and returns the expected data payload.
Was this article helpful?
No
Yes
That’s Great!
Thank you for your feedback
Sorry! We couldn't be helpful
Thank you for your feedback
Your e-mail address
*
Let us know how can we improve this article! *
Need more information
Difficult to understand
Inaccurate/irrelevant content
Missing/broken link
Select at least one of the reasons
Please give your comments
CAPTCHA verification is required.
Cancel
Send
Feedback sent
We appreciate your effort and will try to fix the article
-->
Print
Articles in this Folder
-
Activate SaaS Mode, Request Payment, and Configure Phone Rebilling
-
SaaS User Level Permissions Vs Sub-Account Level Permissions
-
Convert Existing Sub-Account to SaaS Mode Subscription Plan
-
How to Enable Twilio Rebilling for Customers Using Their Own Twilio Account
-
What Is Agency-Managed Twilio and Phone Rebilling in HighLevel?
-
Email Re-Billing on the Unlimited (297/2970) & Founder (497/4970) Plans
Related Articles
-
User Lifecycle Events via Webhooks
-
Public API Endpoints for SaaS Configurator
-
How to Resell Marketplace Apps as a Part of SaaS Plans
-
Selling Marketplace Snapshots with SaaS Plans
-
Why can’t I see all my SaaS plans while creating a subscription?
-
What Is an Agency Sub-Account in HighLevel?
X
0 of 0
Home
Knowledge base
