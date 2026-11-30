<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000007525-why-can-t-i-see-all-my-saas-plans-while-creating-a-subscription-
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000007525-why-can-t-i-see-all-my-saas-plans-while-creating-a-subscription-
- http_status: 200
- accessed: 2026-11-30T06:52:59.609Z
- sha256_raw: 49d2f97320f61e4b44ce92e734d239aba7fc23d49dbd5d259399b313c7904932
- title: Why can’t I see all my SaaS plans while creating a subscription? : HighLevel Support Portal
- page_modified: Modified on: Tue, 17 Mar, 2026 at 6:03 AM

---

-
Why can’t I see all my SaaS plans while creating a subscription? : HighLevel Support Portal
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
- Why can’t I see all my SaaS plans while creating a subscr...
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
Why can’t I see all my SaaS plans while creating a subscription?
Modified on: Tue, 17 Mar, 2026 at 6:03 AM
Overview
If you're unable to see certain SaaS plans while adding a subscription to a client account, it’s usually due to your agency using both SaaS V1 and SaaS V2 systems simultaneously.
This is expected behavior — not a bug.
How SaaS V1 and V2 Work
? SaaS V1 (Stripe-based)
- Uses Stripe as the system of record
- Products, customers, and subscriptions are managed directly in Stripe
- Client sub-accounts are linked to Stripe customers
? SaaS V2 (Agency-based)
- Uses your Agency’s master sub-account as the system of record
- Products, customers, and subscriptions are managed inside HighLevel
- Payment providers act only as gateways
- Client sub-accounts are linked to contacts in your agency account
? Why You’re Not Seeing Some Plans
Each client sub-account is tied to only one system:
| | Client is on | You will see
| SaaS V1 | Only V1 plans
| SaaS V2 | Only V2 plans
? So if:
- You created a plan in V2
- But the client is on V1
➡️ That plan will NOT appear during subscription selection
? Common Scenario
- You set up both V1 and V2
- You create a new plan in V2
- You try to add it to an older client (still on V1)
- The plan is missing ❌
✅ How to Fix It
Step 1: Check whether the client is on V1 or V2:
- Go to Manage Client > SaaS
- Look at the customer ID associated with the sub-account
- If the customer Id starts with 'cus...', then it means that the client is on the V1 system (this is how Stripe customer IDs look like).
- If not, then it means that the customer is on the V2 system (sub-account contact IDs are random strings).
Step 2: Move client to the correct system
- Now that you know whether the client is on the V1 or V2 system, you can move them to the correct system according to where you've created your SaaS plans.
- To move sub-account;
- First, disable SaaS mode for the sub-account
- Then re-enable SaaS
- While re-enabling SaaS, make sure that you choose the correct provider/agency sub-account.
Step 3: Attach the SaaS plan
? Pro Tip
If you're actively using both systems:
- Be consistent about which system you use per client
- Avoid mixing V1 and V2 for the same workflow
Still stuck?
Reach out to support.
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
SaaS Plan Labels Updated to V1 and V2
-
HighLevel SaaS Mode FAQs
-
Import Stripe Products into SaaS Configurator (legacy v1)
-
What Is an Agency Sub-Account in HighLevel?
-
How Product Deletion Works
-
Special Prices for SaaS Sub-Accounts
X
0 of 0
Home
Knowledge base
