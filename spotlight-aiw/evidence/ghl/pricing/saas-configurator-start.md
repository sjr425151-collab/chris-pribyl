<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000008015-getting-started-with-the-saas-configurator
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000008015-getting-started-with-the-saas-configurator
- http_status: 200
- accessed: 2026-11-30T06:36:06.221Z
- sha256_raw: 510a3f3b6c8c75071db69d4433fd4308e848eb1867b5159c3d3dc87115cff63c
- title: Getting Started with the SaaS Configurator : HighLevel Support Portal
- page_modified: Modified on: Sun, 15 Nov, 2026 at 3:30 PM

---

-
Getting Started with the SaaS Configurator : HighLevel Support Portal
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
- Getting Started with the SaaS Configurator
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
Getting Started with the SaaS Configurator
Modified on: Sun, 15 Nov, 2026 at 3:30 PM
SaaS • Configurator • V1 & V2
Getting Started with the SaaS Configurator
The SaaS Configurator helps agencies package, price, sell, and manage recurring SaaS plans for client sub-accounts. It supports both Stripe-based SaaS V1 and Agency Sub-Account-based SaaS V2 architectures. This guide explains how to choose the right architecture, create plans, sell subscriptions, onboard customers, and understand how eligible SaaS V1 subscriptions stay aligned after supported plan changes.
What You'll Learn
Learn how SaaS V1 and V2 differ, connect the appropriate payment provider, create plan categories and SaaS plans, sell through funnels or checkout links, onboard customers, and manage the subscription lifecycle after the initial sale.
Important
SaaS V1 and SaaS V2 are separate billing architectures. SaaS V1 remains Stripe-based, while SaaS V2 uses an Agency Sub-Account as the billing system of record. The SaaS V1 subscription bridge described in this guide keeps eligible selling-sub-account subscriptions aligned after supported upgrades and downgrades; it does not convert V1 subscriptions into V2.
Table of Contents
1
What is the SaaS Configurator?
2
Key Benefits of the SaaS Configurator
3
SaaS V1 vs. SaaS V2
4
How To Set Up the SaaS Configurator
Choose a Payment Provider
5
Selling SaaS
6
SaaS V1 Subscription Sync After Plan Changes
7
Onboarding Customers
8
Running V1 and V2 in Parallel
9
Frequently Asked Questions
10
Related Articles
1
What is the SaaS Configurator?
The SaaS Configurator is HighLevel's built-in tool for packaging platform access into recurring SaaS subscription plans. Agencies can define pricing, features, snapshots, add-ons, usage billing, and other plan settings while controlling how customers purchase and access their sub-accounts.
HighLevel supports two SaaS billing architectures: SaaS V1 and SaaS V2. Both can be managed from the SaaS Configurator, but they differ in where products, subscriptions, and billing records are maintained.
2
Key Benefits of the SaaS Configurator
The SaaS Configurator centralizes the core components needed to sell recurring software access. This gives agencies a repeatable way to package services, automate onboarding, and manage different billing architectures from one SaaS management experience.
Recurring Revenue: Package access into monthly or annual SaaS plans instead of manually billing each client.
Flexible Billing Architecture: Use Stripe-based SaaS V1 or Agency Sub-Account-based SaaS V2 according to your payment-provider and billing needs.
Automated Onboarding: Provision client sub-accounts, apply snapshots, and establish plan access after successful SaaS checkout.
Plan Control: Define features, pricing, categories, trials, credits, add-ons, and usage-based billing from the SaaS plan configuration.
Subscription Accuracy: Eligible SaaS V1 subscriptions sold through a selling sub-account can keep Stripe and the corresponding selling-sub-account subscription aligned after supported upgrades and downgrades.
3
SaaS V1 vs. SaaS V2
SaaS V1 and V2 are separate billing architectures rather than sequential versions that require migration. Understanding which system owns the subscription helps you choose the correct setup, payment provider, and troubleshooting workflow.
| | Architecture | SaaS V1 | SaaS V2
| System of record | Stripe | HighLevel through the selected Agency Sub-Account
| Payment providers | Stripe | Supported payment providers connected to the Agency Sub-Account
| Products managed in | Stripe | HighLevel
| Billing interval changes | Handled according to the V1/Stripe subscription workflow | Monthly and annual intervals can be changed as part of a supported plan upgrade or downgrade
| Proration for plan changes | Can be handled through the V1/Stripe billing workflow | Not supported for tier changes, interval changes, or combined tier and interval changes
Architecture guardrail: The SaaS V1 subscription bridge does not change the V1 system of record. Stripe continues to own the V1 subscription even when the corresponding subscription in a selling sub-account is synchronized after a supported plan change.
For a deeper architectural comparison, see SaaS V1 vs SaaS V2: What's the Difference?
4
How To Set Up the SaaS Configurator
Proper setup establishes which billing architecture owns your subscriptions and ensures customers can purchase the correct plans. Complete the payment-provider configuration before creating plans so pricing, products, and subscription records are associated with the intended system.
Before You Begin
Confirm the required agency access and payment-provider configuration before creating your first SaaS plan. The prerequisites differ depending on whether you are using V1 or V2.
- You have the appropriate Agency Admin access.
- For SaaS V1: You have a Stripe account available to connect to the agency.
- For SaaS V2: You have an Agency Sub-Account with a supported payment provider configured under Payments > Integrations.
Connect Stripe for SaaS V1
SaaS V1 uses Stripe as the billing system of record, so the agency Stripe connection must be established before creating V1 plans and prices.
- Go to Agency View > Settings > Stripe.
- Click Connect with Stripe and complete the connection flow.
- Return to Agency View > SaaS Configurator and continue to plan creation.
Select an Agency Sub-Account for SaaS V2
SaaS V2 uses a designated internal Agency Sub-Account to manage products, subscriptions, and payments. Select the sub-account that should serve as the billing system of record before creating V2 plans.
- Go to Agency View > SaaS Configurator > Configure.
- Click Select Sub-Accounts.
- Choose the Agency Sub-Account and click Add Sub-Account.
- Confirm that a supported payment provider is configured under Payments > Integrations inside that sub-account.
What is an Agency Sub-Account? It is an internal sub-account owned by the agency and used for agency operations. In SaaS V2, it serves as the billing system of record for the SaaS products and subscriptions associated with it.
Create a Plan Category
Plan categories organize related plans into upgrade and downgrade paths. Keeping compatible plans in the same category helps determine which destination plans customers can select later.
- Open SaaS Configurator > Advanced Settings.
- Click Add New Category.
- Enter a category name and select the currency.
- Click Save.
Currency: Plans within the same category should use the same currency. If you sell in multiple currencies, use separate categories so customers are presented with compatible upgrade and downgrade options.
Plan changes: Supported upgrades and downgrades do not require disabling and re-enabling SaaS. Changing a plan's category or level can affect which plan-change paths are available to customers, so review category structure carefully before editing it.
Choose a Payment Provider
Review the provider's version and data-management description before continuing. This helps you select the intended billing configuration for your SaaS plans or client accounts.
Payment providers appear as cards showing the provider logo, a V1 or V2 label, and a description of where customer and subscription data is managed.
- V1 (Agency): The agency Stripe configuration manages customer and subscription data in Stripe.
- V2 (Sub-account): The sub-account configuration manages customer and subscription data in HighLevel.
- Not supported: These providers remain visible but cannot be selected for SaaS subscription or rebilling setup.
Check the version, not just the provider name: Stripe can appear under both V1 and V2. Review the card's version and data-management description to distinguish the configurations.
Example provider selection during SaaS plan creation. Review the version and data-management description on each card. Provider and account names shown are examples.
Shared selection experience: The same provider-selection interface is used for individual SaaS activation and rebilling from Manage Client, bulk SaaS activation, bulk rebilling, and SaaS plan creation.
Setup progress: The progress indicator identifies the current stage and the remaining setup steps. Follow the sequence displayed for the setup flow you are using.
Reopening setup: When you reopen the setup flow, it returns to the initial provider-selection step.
Create a SaaS Plan
A SaaS plan defines what the customer pays and what they receive. Configure the plan details carefully because pricing, feature access, snapshots, add-ons, and usage rules become part of the customer's subscription experience.
- From Agency View, click SaaS Configurator, open Plans & pricing, then click Add your plan.
- On the provider-selection screen, select an available provider card for the billing configuration you intend to use. Review its V1 (Agency) or V2 (Sub-account) label and data-management description.
See Choose a Payment Provider for details, then click Continue to create plan.
- Configure the plan details, category, pricing, features, snapshot, add-ons, Marketplace apps, trial or credits, and usage billing as needed.
- Select at least one product feature for the plan.
- Review the configuration and save the plan.
| | Configuration | Purpose
| Plan Details | Name and customer-facing plan information
| Category | Determines related upgrade and downgrade paths
| Pricing | Monthly and/or annual subscription pricing
| Features & Snapshot | Controls access and optional automatic sub-account configuration
| Add-ons | Optional paid capabilities customers can select
| Marketplace Apps | Eligible third-party apps bundled with the plan
| Trial & Credits | Trial duration and complimentary-credit behavior
| Usage Billing | Usage-based or per-unit charges configured for the plan
At least one feature is required: Select one or more features before saving a SaaS plan. A plan cannot be completed without a product feature selected.
5
Selling SaaS
SaaS plans can be sold through a branded funnel or through a direct SaaS checkout link. The sales workflow differs between V1 and V2 because V1 products originate in Stripe while V2 products are managed from the selected Agency Sub-Account.
Sell SaaS V1 Through a Selling Sub-Account Funnel
The V1 funnel workflow brings the Stripe-based SaaS product into a selling sub-account so it can be placed on an order form. This is also the selling pattern associated with the V1 subscription synchronization behavior described later in this guide.
- Switch to the sub-account used to sell the SaaS subscription.
- Go to Payments > Products > Import From Stripe.
- Find the SaaS Stripe product and import the applicable price.
- Go to Sites > Funnels.
- Add the imported SaaS product to a supported order form and publish the funnel.
For detailed import instructions, see Import Products / Price From Stripe.
When a V1 Stripe price changes: Re-import the updated price into the selling sub-account before selecting it in a funnel or website. Updating the SaaS plan or Stripe price does not automatically replace the product price already selected on an existing funnel order form.
Sell SaaS V2 Through an Agency Sub-Account Funnel
V2 products are created and managed through the Agency Sub-Account, so they can be selected directly from that sub-account's Payments and funnel tools without importing them from Stripe.
- Switch to the applicable Agency Sub-Account.
- Go to Payments > Products and confirm the SaaS product is available.
- Go to Sites > Funnels and add the SaaS product to the appropriate order form.
Generate a Direct SaaS Checkout Link
A direct checkout link provides a faster sales option when you do not need a full funnel. The link can be shared through email, proposals, social channels, or buttons on another webpage.
- Open SaaS Configurator > Plans & Pricing.
- Locate the SaaS plan.
- Click Copy Sale Link.
- Share the checkout link with the customer.
Subscription-sync scope: The V1 bridge described below applies to eligible subscriptions using the selling-sub-account workflow. Do not assume every SaaS Configurator checkout method uses the same selling-sub-account subscription path unless that workflow is specifically documented.
6
SaaS V1 Subscription Sync After Plan Changes
Eligible SaaS V1 subscriptions sold through a selling sub-account can have a Stripe subscription and a corresponding subscription record inside that selling sub-account. Supported SaaS upgrades and downgrades now update both records so plan information does not remain stale in the selling sub-account.
| | Before | After a Supported V1 Plan Change
| The SaaS plan change could update Stripe while the corresponding selling-sub-account subscription remained on older plan data. | The supported plan change updates Stripe and the corresponding selling-sub-account subscription in the same flow.
| The selling-sub-account subscription could reference an outdated product or price. | The current product and price are synchronized to the corresponding subscription.
| Downstream invoices could use stale plan information. | Invoices generated from the selling-sub-account subscription can reflect the current plan information.
| Applicable tax could be based on older plan information. | When tax applies, it can be recalculated using the current plan information after the qualifying plan change.
Covered V1 pattern: SaaS plan → Stripe product → product imported into the selling sub-account → subscription sold from that selling sub-account → supported SaaS upgrade or downgrade.
Not retroactive: Existing Stripe and selling-sub-account subscription mismatches are not automatically backfilled. A future qualifying upgrade or downgrade can update both records through the new synchronization flow.
Manual Stripe edits: Do not assume arbitrary changes made directly in Stripe automatically trigger the V1 subscription bridge. The synchronization described here is tied to supported SaaS upgrade and downgrade events.
7
Onboarding Customers
SaaS onboarding connects a successful subscription purchase to the client's sub-account, feature access, and any configured snapshot. Understanding what happens at checkout helps distinguish initial provisioning from later subscription lifecycle events such as upgrades and downgrades.
New Customer Through SaaS Checkout
When a new customer successfully completes a supported SaaS checkout, the configured SaaS workflow provisions the subscription and corresponding sub-account access.
- Payment is confirmed through the applicable billing architecture.
- The sub-account is created or linked to the customer as applicable.
- The configured snapshot is applied when a snapshot is attached to the SaaS plan.
- Customer access is established according to the onboarding workflow.
- The subscription becomes active or trialing according to the plan configuration.
After onboarding: For eligible SaaS V1 subscriptions sold through the selling-sub-account workflow, a later supported upgrade or downgrade can update both the Stripe subscription and the corresponding selling-sub-account subscription.
Manually Add SaaS to an Existing Sub-Account
Use the manual SaaS subscription flow when the client already has a sub-account and needs to be placed on a SaaS plan without creating a new location through checkout.
- Go to Agency View > Sub-Accounts.
- Open the target sub-account and select Manage Client.
- Open the SaaS area and select Add a SaaS Subscription.
- Select the supported provider card for the intended billing configuration. Review its V1/V2 label and the description of where customer and subscription data is managed.
See Choose a Payment Provider for help interpreting the cards and unavailable options.
- Choose or create the customer profile.
- Select the SaaS plan.
- If needed, configure a Special Price for that specific client.
- Complete the payment flow so the subscription can be linked to the sub-account.
Special Prices: A special price can be useful for promotional pricing, enterprise agreements, or grandfathered rates because it applies to that client without changing the public plan price.
8
Running SaaS V1 and V2 in Parallel
Agencies can operate V1 and V2 plans at the same time. Keeping the architectures separate lets existing Stripe-based V1 subscriptions continue while new plans use V2 where its billing architecture is a better fit.
- Both architectures can appear in the SaaS Configurator.
- V1 subscriptions continue to use Stripe as the billing system of record.
- V2 subscriptions use the selected Agency Sub-Account as the billing system of record.
- The V1 subscription bridge does not migrate or convert a V1 subscription into V2.
Where to Troubleshoot Billing
Start troubleshooting in the system of record for the subscription. This helps avoid making a billing change in the wrong architecture.
| | Architecture | Start Here
| V1 | Stripe and the SaaS V1 subscription configuration
| V2 | The selected Agency Sub-Account and its Payments module
9
Frequently Asked Questions
Q: Does the new V1 subscription bridge make SaaS V1 the same as SaaS V2?
No. Stripe remains the SaaS V1 system of record. The bridge only keeps the corresponding selling-sub-account subscription aligned after supported V1 upgrades and downgrades.
Q: Are existing V1 subscription mismatches automatically fixed?
No. The synchronization is not a retroactive backfill. A future qualifying upgrade or downgrade can update both the Stripe and selling-sub-account records.
Q: Does manually editing a V1 subscription in Stripe guarantee the selling-sub-account subscription will update?
No automatic guarantee should be assumed for arbitrary manual Stripe edits. The bridge is documented for supported SaaS upgrade and downgrade events.
Q: Do I need to disable and re-enable SaaS when a customer changes plans?
No. Supported upgrade and downgrade workflows do not require disabling and re-enabling SaaS simply to move a customer between eligible plans.
Q: What happens if I change a V1 Stripe price used on a funnel?
Import the updated Stripe price into the selling sub-account and update the product or price selected on the applicable funnel or website.
Q: Can SaaS V2 customers move between monthly and annual billing?
Yes. SaaS V2 can change between monthly and annual billing as part of a supported plan upgrade or downgrade. SaaS V2 does not support proration for tier changes, interval changes, or combined tier and interval changes.
Q: Can I operate V1 and V2 plans at the same time?
Yes. V1 and V2 can coexist in the SaaS Configurator while retaining their separate systems of record and payment workflows.
10
Related Articles
SaaS V1 vs SaaS V2: What's the Difference? How to Upgrade or Downgrade a SaaS Plan for a Location SaaS Configurator - Modify Plan Category and Plan Level Import Products / Price From Stripe Automatic Tax Calculation with Stripe for SaaS Subscriptions How to Configure Downgrade Settings for SaaS Clients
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
Import Stripe Products into SaaS Configurator (legacy v1)
-
How to Import Stripe Products into SaaS Configurator
-
How to Upgrade SaaS Plan for a Location
-
Automatic Tax Calculation with Stripe for SaaS Subscriptions
-
SaaS Plan Labels Updated to V1 and V2
-
How to Configure Downgrade Settings for SaaS Clients
X
0 of 0
Home
Knowledge base
