<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000007347
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000007347
- http_status: 200
- accessed: 2026-11-30T06:35:39.025Z
- sha256_raw: 2c5822964341a75db02a25a4976464e3547cf7e6c9bdd0aee1f433a2656066b6
- title: Snapshot Load Retry in HighLevel: Fix Failed Loads : HighLevel Support Portal
- page_modified: Modified on: Fri, 20 Feb, 2026 at 5:46 PM

---

-
Snapshot Load Retry in HighLevel: Fix Failed Loads : HighLevel Support Portal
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
- Account Snapshots
- Snapshots
-
...
- Knowledge base
- Account Snapshots
- Snapshots
- Snapshot Load Retry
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
Snapshot Load Retry
Modified on: Fri, 20 Feb, 2026 at 5:46 PM
Snapshot Load Retry helps you quickly recover from snapshot pushes that fail for one or more sub-accounts. Instead of rebuilding a full push, you can retry only the failed sub-accounts directly from Load History and watch the retry progress update in real time. This is especially useful for resolving temporary errors like timeouts or account-specific permission issues.
TABLE OF CONTENTS
- What is Snapshot Load Retry?
- Key Benefits of Snapshot Load Retry
- Where to Find Snapshot Load Retry
- Track Retry Progress
- Retry Availability Rules
- Frequently Asked Questions
- Related Articles
What is Snapshot Load Retry?
Snapshot Load Retry is a recovery tool in HighLevel that lets you re-run failed sub-account imports from the same snapshot load attempt. Keeping retries tied to the original load makes it easier to troubleshoot, audit what happened, and finish a rollout without recreating a brand-new push.
Key Benefits of Snapshot Load Retry
Recovering failed snapshot loads quickly prevents delays in onboarding and reduces repetitive work when only part of a batch fails.
- Time savings: Retry failed sub-accounts without rebuilding a full snapshot push.
- Less manual effort: Re-run failures with a couple of clicks instead of starting from scratch.
- Better organization: Retries stay grouped under the original load for easier auditing and troubleshooting.
- Faster recovery: Resolve temporary issues (timeouts, intermittent errors, access problems) and complete the push sooner.
Where to Find Snapshot Load Retry
Knowing exactly where Snapshot Load Retry lives makes it easier to act quickly when a load fails, especially during larger rollout batches.
- Go to Snapshots in your Agency view.
- Open Load History.
- Select a load that shows one or more failed sub-accounts.
- Open the load details to access retry options (such as retrying all failures or retrying selected accounts).
Retry All Failed Sub-Accounts
Retry All Failed is the fastest option when multiple sub-accounts in the same batch need another attempt. It reruns only the failed sub-accounts while leaving successful sub-accounts untouched.
- Open Snapshots → Load History.
- Click the load that contains failed sub-accounts.
- Click Retry All Failed.
- Watch statuses update as HighLevel retries only the failed items in the batch.
Retry Specific Sub-Accounts
Retry Selected is ideal when only a few sub-accounts failed and you want a targeted retry. This helps you focus on specific accounts after fixing a known issue (like permissions) before re-running the load.
- Open Snapshots → Load History and select the relevant load.
- Expand the batch details to view the sub-account list.
- Select the checkbox next to each failed sub-account you want to retry.
- Click Retry Selected.
Track Retry Progress
Clear progress tracking helps you confirm which sub-accounts recovered successfully and which ones still need attention without switching pages or recreating the push.
- Status indicators update as retries run (for example: In Progress, Successful, Failed).
- Progress updates appear within the same load details view, so you don’t need to restart the process.
- Retry attempts remain associated with the original load for easier review and troubleshooting.
Retry Availability Rules
These safeguards help ensure retries remain reliable and prevent you from reloading outdated snapshot content into sub-accounts. Snapshot Load Retry is unavailable in these scenarios:
- 48-hour limit: Loads older than 48 hours can’t be retried. Create a new load instead.
- Snapshot refreshed or modified: If the snapshot was refreshed/updated after the original load, start a new load to ensure the most current snapshot version is applied.
Frequently Asked Questions
Q: Does Snapshot Load Retry apply new changes I made to the snapshot?
No. If the snapshot was refreshed or updated after the original load, start a new load to ensure the latest snapshot version is used.
Q: Can I retry a snapshot load after 48 hours?
No. Retry is only available within 48 hours of the original load. After that, create a new load.
Q: Will retrying overwrite the sub-accounts that were successful the first time?
No. Retry actions run only for the sub-accounts that failed. Successful sub-accounts are not retried.
Q: Who can run Snapshot Load Retry?
Users who have access and permissions to push/load snapshots in the Agency view can run retries from Load History.
Related Articles
- Pushing & Loading Snapshot Updates to Client Accounts
- Load Snapshots Into Existing Sub-Account
- Refresh or Update Snapshots
- Snapshots – Overview
- Snapshot Version Management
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
Snapshots - Overview
-
Creating New Snapshots in HighLevel
-
How to Share Snapshots
-
Load Snapshots Into Existing Sub-Account
-
Refresh or Update Snapshots
-
Delete & Edit the Name of Snapshots
Related Articles
-
How to Import Snapshots in HighLevel
-
Snapshots - Overview
-
Snapshot Workflow Email Action – Enhanced Flow
-
How to View Snapshot Load History in a Subaccount
-
Snapshot Management: Selective Asset Snapshots and Force Snapshot Creation
-
Creating New Snapshots in HighLevel
X
0 of 0
Home
Knowledge base
