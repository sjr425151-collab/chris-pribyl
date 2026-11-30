<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/48001216453-how-to-cancel-saas-sub-account-for-your-client
- final_url: https://help.gohighlevel.com/support/solutions/articles/48001216453-how-to-cancel-saas-sub-account-for-your-client
- http_status: 200
- accessed: 2026-11-30T06:52:45.787Z
- sha256_raw: 6876e6e9b60b56ccd53a10c0e921aaa9238e3c86b15ba4a06c9c79ca977ea19f
- title: How to Cancel SaaS sub-account for your client : HighLevel Support Portal
- page_modified: Modified on: Fri, 27 Jun, 2025 at 3:52 PM

---

-
How to Cancel SaaS sub-account for your client : HighLevel Support Portal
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
- How to Cancel SaaS sub-account for your client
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
How to Cancel SaaS sub-account for your client
Modified on: Fri, 27 Jun, 2025 at 3:52 PM
This Article is a complete guide for all cancellation processes for SaaS-enabled sub-accounts. It contains instructions on how to cancel a SAAS sub-account for your client and how to allow them to cancel their SAAS subscription with your Agency.
IMPORTANT: Key points to remember when Cancelling Saas for a Sub-account.
1. You must be logged in with an Agency-level (admin) user – sub-accounts can only be canceled by Agency admins.
2. If you don’t see “Cancel SaaS” under Settings → SaaS, go to Agency Dashboard → Sub-accounts, click the three-dot menu on the client’s tile, and select “Cancel Subscription.”
3. If the button is still missing, ensure the sub-account has an active SaaS plan. Inactive or trial accounts won’t show a cancel option.
If you’ve verified the above and still can’t cancel, please reach out to HighLevel Support
TABLE OF CONTENTS
- Instructions to cancel SaaS-enabled sub-account yourself- Step 1: Reconcile SaaS Wallet Balance
- Step 2: Disable SaaS on the Sub-Account from Agency View
- Step 3: Close Twilio / Mailgun Sub-Accounts - For Clients who're leaving your Agency
- Step 4: Remove User from Team Management / Delete the Sub-Account - For Clients who're leaving your Agency
- Instructions to allow the client to cancel their subscription
- FAQ
Instructions to cancel SaaS-enabled sub-account yourself
Step 1: Reconcile SaaS Wallet Balance
If the client has any non-complimentary credits in their wallet, you must refund those in Stripe.
You can check if the wallet credits are complimentary or non-complimentary by going to sub-account settings > Company Billing > See Details (Transaction History)
For more details, please review this article: SaaS Wallet Credit Management
Step 2: Disable SaaS on the Sub-Account from Agency View
Disable SaaS for this sub-account by going to Agency view > Accounts tab > View Details:
Cancel the Stripe subscription if you no longer want to charge the client for the SaaS plan:
Note: We recommend exporting all transaction details before disabling SaaS, because once SaaS mode is disabled, all transaction/wallet history will be removed.
Step 3: Close Twilio / Mailgun Sub-Accounts - For Clients who're leaving your Agency
If the sub-account has Twilio or Email (Mailgun), Rebilling is turned on after disabling SaaS; their Twilio / Mailgun sub-account will still be connected in Agency Settings > Twilio / Mailgun. Make sure you've deleted those connections and closed these sub-accounts.
Step 4: Remove User from Team Management / Delete the Sub-Account - For Clients who're leaving your Agency
This step depends on your choice.
- If you want to keep the client's data even after removing them, go to Agency Settings > Team and remove the client's user.
- If you don't want to keep their data, go to Accounts > View Details, and delete the sub-account
Instructions to allow the client to cancel their subscription
SaaS agencies can now allow their SaaS clients to cancel their subscriptions. This feature is turned off by default because we believe taking cancellation requests and getting an opportunity to save the SaaS client is essential in churn-aversion. But regardless, the decision rests with the agencies now! Agencies can enable this feature by going to their SaaS configurator.
Mark the checkbox to Allow clients(sub-accounts) to cancel their subscriptions and then hit the Save Changes button.
Please Note:
This will apply this setting to all SAAS accounts that will be created using your SAAS configurator moving forward.
This feature can also be controlled at a per-client level by Going to the Agency Sidebar> Sub-Accounts> Scroll to the specific client> Click on their name or on Manage Client:
Once you mark the checkbox to Allow client (sub-account) to cancel their subscription, They will be able to Cancel their Subscription. This setting will only apply to this sub-account and not all SAAS accounts created using your SAAS configurator moving forward. Sub-account, Once this checkbox is marked, your client will see a Modify Subscription button below their subscription details in Settings> Company Billing:
Upon clicking Cancel, your client will see the following confirmation popup:
Once they click on Confirm Cancellation, They will see this message:
Whenever they try to access that canceled account they will see this message until they reactivate:
Your clients can reactivate their sub-accounts by clicking the reactivate button if they cancel their subscriptions. Also, they will have the option to change payment methods if required.
Your client can also reach out to you using the agency's email under company settings if they ever get locked out erroneously.
FAQ
When my client cancels, will it automatically pause their sub-account?
This behavior depends upon the following settings on the SaaS configurator:
Therefore agencies can decide the behavior that suits them.
What will happen on Stripe with the client subscription once they cancel?
The subscription will also end on the Stripe side.
If my clients have remaining credits, what will occur?
Any remaining balance or credits in your client's account will be forfeited.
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
Convert Existing Sub-Account to SaaS Mode Subscription Plan
-
Why can’t I see all my SaaS plans while creating a subscription?
-
Quizzes and QR Codes in SaaS Plan Configurations
-
HighLevel SaaS Mode FAQs
-
How to Enable SaaS Mode for Multiple Sub-Accounts in Bulk
-
How to Configure Downgrade Settings for SaaS Clients
X
0 of 0
Home
Knowledge base
