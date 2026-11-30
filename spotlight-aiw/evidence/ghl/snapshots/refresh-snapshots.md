<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/48000982583
- final_url: https://help.gohighlevel.com/support/solutions/articles/48000982583
- http_status: 200
- accessed: 2026-11-30T06:34:44.166Z
- sha256_raw: e791f9386251bc841f82a4a0837b835a198c229016c1c7b36579858c0c4a8b30
- title: Refresh or Update Snapshots in HighLevel : HighLevel Support Portal
- page_modified: Modified on: Fri, 27 Nov, 2026 at 8:31 AM

---

-
Refresh or Update Snapshots in HighLevel : HighLevel Support Portal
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
- Refresh or Update Snapshots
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
Refresh or Update Snapshots
Modified on: Fri, 27 Nov, 2026 at 8:31 AM
When you make changes to a client sub-account (like new workflows, forms, or funnels), your existing snapshot does not update automatically. To capture these new changes and make them available for future imports or updates, you need to manually refresh the snapshot.
TABLE OF CONTENTS
- How to Refresh a Snapshot
- Handling Failed Assets during Refresh
- Workflow Contact Cleanup After Snapshot Refresh
- What Happens When You Click “Push Updates”?
- Quick Tips
How to Refresh a Snapshot
Refreshing a snapshot copies the latest selected assets from its source sub-account. Before refreshing, you can review which assets will be added, updated, or removed. This helps you verify your selections and avoid unintentionally removing assets from the snapshot.
- From Agency View, select Account Snapshots in the left-hand menu, then click My Snapshots.
- Find the snapshot you want to update and click the Refresh Snapshot icon (↻) next to it.
- In the Refresh snapshot window, select the assets you want to include and deselect any assets you want to remove.
- Review the Review summary column to see what will happen to each asset:
- Add (green): The newly selected asset will be added to the snapshot.
- Update (blue): An existing selected asset will be refreshed with the latest version from the source sub-account. This label appears even if the asset has not been edited.
- Remove (red): An asset currently in the snapshot has been deselected and will be removed from the snapshot.
- Review the Add, Update, and Remove counts displayed for each asset category. Check the overall totals at the bottom of the window, next to the Refresh button. These counts update automatically as you select or deselect assets.
- After confirming the changes, click Refresh to update the snapshot. If you do not want to apply the changes, close the window without clicking Refresh.
Note: Nothing changes in the snapshot until you click Refresh.
Note: After you click Refresh, HighLevel loads the selected assets from the source sub-account. You’ll see a progress indicator showing how many assets have been loaded. If some assets fail to load, the refresh will still continue for the others instead of stopping the entire process.
Handling Failed Assets during Refresh
If one or more assets fail to load during a refresh, they will be marked as failed while the rest of the selected assets continue processing.
You can retry loading only the failed assets instead of restarting the entire refresh. This helps you fix temporary issues (like intermittent timeouts) without blocking the overall snapshot update.
Workflow Contact Cleanup After Snapshot Refresh
If a snapshot refresh removes steps inside workflows that were created from the snapshot (for example, deleting a wait step), HighLevel automatically removes any contacts that were waiting on the deleted step so they don’t get stuck.
What you’ll see:
- A one-time heads-up appears the next time you open an affected workflow (shown only when it applies).
- In Execution Logs, the workflow records an entry labeled “Removed by - Snapshot Refresh” with more details in the side panel.
Note: This applies only to workflows created from snapshots when a refresh deletes steps. Directly deleting a step in a workflow already removes waiting contacts.
What Happens When You Click “Push Updates”?
After refreshing a snapshot, you’ll see the “Push Update” button available for that snapshot. Clicking it lets you:
- Select which sub-accounts (that previously imported this snapshot) should receive the update
- Choose the assets to push (e.g., only workflows, or specific forms)
- Manually sync updates into those sub-accounts without reloading the entire snapshot
Note: Updates only push to sub-accounts inside your own agency. External agencies must re-import using a new link.
Quick Tips
- Review the Remove indicators and totals before clicking Refresh to confirm that no assets will be removed unintentionally.
- Always refresh your snapshot before sharing or pushing updates
- Use the Push Update feature to sync selected changes to client accounts
- Pushed updates are selective, not destructive - existing data stays safe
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
Snapshot Management: Selective Asset Snapshots and Force Snapshot Creation
-
Snapshot Version Management
-
Organized Nested Asset Selection for Snapshots
-
Snapshot Workflow Email Action – Enhanced Flow
-
How to Clone and Share Managed Agents Using Snapshots
-
Assets Protected Snapshots ( Called "IP Protected" Earlier )
X
0 of 0
Home
Knowledge base
