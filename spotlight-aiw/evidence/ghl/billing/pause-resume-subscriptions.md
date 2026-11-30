<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000004138-pause-and-resume-subscriptions
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000004138-pause-and-resume-subscriptions
- http_status: 200
- accessed: 2026-11-30T06:52:58.028Z
- sha256_raw: ce10aac1a2856016b4346b2a3ff1ad85e5fa066030c3e8842181a984d2f87734
- title: Pause and Resume Customer Subscriptions : HighLevel Support Portal
- page_modified: Modified on: Thu, 17 Sep, 2026 at 11:27 AM

---

-
Pause and Resume Customer Subscriptions : HighLevel Support Portal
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
- Payments
- Orders, Subscriptions, and Transactions
-
...
- Knowledge base
- Payments
- Orders, Subscriptions, and Transactions
- Pause and Resume Subscriptions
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
Pause and Resume Subscriptions
Modified on: Thu, 17 Sep, 2026 at 11:27 AM
Payments • Subscriptions • Billing
Pause and Resume Subscriptions
Pause and Resume Subscriptions gives you a temporary alternative to canceling an eligible recurring subscription. You can pause a subscription indefinitely or until a specific date, choose how invoices are handled during the pause, and manually resume the subscription when needed. Availability depends on the subscription's payment provider, current status, and the user's Payments permissions.
What You'll Learn
Learn when Pause and Resume actions are available, how to choose between an indefinite or dated pause, how invoice handling works during the pause period, how to resume billing, and which permissions affect subscription management.
Important
Pause and Resume actions are not available for every subscription. The controls you see can vary based on the payment provider, current subscription status, and your assigned Payments permissions. Always review the actions available on the specific subscription before making a billing change.
Table of Contents
1. What Is Pause and Resume Subscriptions?
2. Key Benefits of Pause and Resume Subscriptions
3. Prerequisites and Limitations
4. How To Pause a Subscription
5. How Invoices Behave While a Subscription Is Paused
6. How To Resume a Subscription
7. How Pause and Resume Activity Appears in Exports
8. Frequently Asked Questions
9. Related Articles
1
What Is Pause and Resume Subscriptions?
Pause and Resume Subscriptions lets you temporarily interrupt the normal recurring billing lifecycle of an eligible subscription without canceling the subscription completely. This is useful when a customer needs a temporary billing break but expects to continue the subscription later.
You can pause an eligible subscription Indefinitely or choose a Custom Date. A custom-date pause is designed to resume when the selected pause period ends, while an indefinite pause remains paused until you manually resume it.
If a custom-date subscription needs to restart sooner, you can manually resume it before the scheduled resume date when the Resume action is available.
2
Key Benefits of Pause and Resume Subscriptions
Pausing gives billing teams more flexibility when a customer needs a temporary interruption without requiring the subscription to be canceled and recreated later.
- Temporary Billing Flexibility: Pause an eligible recurring subscription instead of canceling it completely.
- Flexible Pause Duration: Choose an indefinite pause or set a custom resume date.
- Early Manual Resume: Resume a custom-date pause before the selected pause period ends when needed.
- Invoice Control: Choose between the documented Draft and Mark as void invoice-handling options during the pause.
- Pause Tracking: Export pause-related dates with subscription data for billing analysis and recordkeeping.
3
Prerequisites and Limitations
Subscription lifecycle controls are context-sensitive. Confirm that the subscription is available in the Payments area and that your user permissions allow the required action before troubleshooting a missing Pause or Resume option.
- The subscription must be available under Payments → Subscriptions.
- Pause and Resume availability can depend on the subscription's payment provider.
- The subscription's current status can affect which actions are available.
- The user must have the appropriate Subscriptions permissions within the Payments module.
- Not every payment provider or subscription state supports every lifecycle action.
Provider support: Do not assume Pause and Resume is supported for every recurring payment provider simply because that provider can create subscriptions. Check the available actions on the specific subscription.
Review a User's Subscription Permissions
Subscription permissions determine whether a staff member can view and manage recurring billing lifecycle actions. Review these permissions when one user can manage a subscription but another user cannot.
- From the applicable Sub-Account, select Settings.
- Select My Staff.
- Open the user whose access you want to review.
- Expand Roles & Permissions.
- Review the permissions under Subscriptions and grant only the lifecycle access required for the user's role.
- Save the user's permission changes.
4
How To Pause a Subscription
Pausing an eligible subscription lets you define both the length of the billing pause and how scheduled invoices should be handled during that period. Review both settings carefully before confirming the change.
- Open the applicable Sub-Account.
- Go to Payments → Subscriptions.
- Locate the subscription you want to pause.
- Open the three-dot menu for the subscription.
- Select the available pause action.
- Choose the pause duration:- Indefinite: Keeps the subscription paused until you manually resume it.
- Custom Date: Lets you select when the pause period should end. You can still manually resume the subscription earlier.
- Choose the invoice behavior you want to use during the pause.
- Review the selections and confirm the pause.
5
How Invoices Behave While a Subscription Is Paused
Invoice behavior controls how scheduled billing is handled during the pause period. HighLevel currently documents two pause preferences: Draft and Mark as void.
| | Option | How It Is Used
| Draft | Keeps the applicable invoices in draft mode so they can be reviewed and handled later.
| Mark as void | Uses the documented void behavior for scheduled billing during the selected pause period.
Choose deliberately: Draft and Mark as void serve different billing workflows. Select the option that matches how you intend to handle scheduled billing records while the subscription is paused.
6
How To Resume a Subscription
Resuming returns a paused subscription to its recurring billing lifecycle when the provider, subscription status, and your permissions support the action. Custom-date pauses can also reach the end of their selected pause period without requiring an early manual resume.
- Open the applicable Sub-Account.
- Go to Payments → Subscriptions.
- Locate the paused subscription.
- Open the three-dot menu.
- Select Resume.
- Review the confirmation prompt and confirm the resume action.
Custom Date vs. Indefinite: A custom-date pause can end at the selected time or be resumed manually earlier. An indefinite pause requires a manual resume.
7
How Pause and Resume Activity Appears in Exports
Subscription exports can help billing teams analyze pause activity outside the Payments dashboard. Current CSV exports include pause-related dates that can be used for reporting, reconciliation, and retention analysis.
| | Export Field | What It Represents
| Last paused on date | The most recent pause timestamp available for the subscription.
| Resumed on date | The actual date the subscription resumed from a paused state.
| Pause end date | The expected end date of the most recent dated pause when applicable.
8
Frequently Asked Questions
Q: Can I resume a subscription before its custom resume date?
Yes. A subscription paused until a custom date can be manually resumed before the selected pause period ends when the Resume action is available.
Q: Does an indefinite pause resume automatically?
No. An indefinitely paused subscription remains paused until it is manually resumed.
Q: What invoice options are available when I pause a subscription?
The current pause workflow documents Draft and Mark as void as the available invoice-handling preferences.
Q: Why don't I see Pause or Resume for a subscription?
Available actions can depend on the subscription's payment provider, current status, and your Payments permissions. Confirm all three before treating the missing action as an error.
Q: Can two users in the same sub-account see different subscription actions?
Yes. Payments permissions can restrict which subscription lifecycle actions each user can perform, even when both users can access the same sub-account.
Q: Can I report on when subscriptions were paused and resumed?
Yes. Subscription CSV exports include pause-related fields such as the last paused date, resumed date, and pause end date when applicable.
Q: Is pausing a customer subscription the same as pausing a sub-account?
No. Pausing a subscription changes the lifecycle of a recurring payment subscription. Pausing a sub-account is a separate agency-level feature that affects access to the sub-account.
Related Articles
- Payments - What Is Listed on the Subscriptions Page?
- Managing Granular Permissions for Payments
- Export or Download Subscriptions as CSV
- Supported Payment Providers & Methods by Product Area
- Pause / Resume Sub-Accounts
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
Payments - What Is Listed on the Subscriptions Page?
-
Subscription & Refund trigger for payments
-
Subscription Settings - Failed Payment Retries
-
Pause and Resume Subscriptions
-
Import Transactions and Orders using CSV files
-
How to Modify Existing Subscriptions
Related Articles
-
Managing Granular Permissions for Payments
-
Payments - What Is Listed on the Subscriptions Page?
-
Pause Account Feature – Everything You Need to Know
-
Assigning User Permissions for Payments Module
-
What happens in case of a payment failure for a Subscription?
-
ClientPortal Builder Enhancement Pack
X
0 of 0
Home
Knowledge base
