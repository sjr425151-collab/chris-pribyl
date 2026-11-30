<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000008713-working-hours-for-conversation-ai
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000008713-working-hours-for-conversation-ai
- http_status: 200
- accessed: 2026-11-30T06:35:53.069Z
- sha256_raw: 8aa9dc178a7a70f65afdbd1dba4b423c6d06f371e4773fb8e914c8955207075e
- title: Working Hours for Conversation AI | HighLevel Help Center : HighLevel Support Portal
- page_modified: Modified on: Wed, 7 Oct, 2026 at 10:46 PM

---

-
Working Hours for Conversation AI | HighLevel Help Center : HighLevel Support Portal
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
- AI Employee
- Conversation AI
-
...
- Knowledge base
- AI Employee
- Conversation AI
- Working Hours for Conversation AI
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
Working Hours for Conversation AI
Modified on: Wed, 7 Oct, 2026 at 10:46 PM
Working Hours for Conversation AI gives businesses control over when each AI agent actively responds to customers. You can create per-agent schedules, choose which channels follow those hours, and use either the contact's timezone or the business timezone. After-hours options can acknowledge customers, notify your team, tag contacts, and follow up when business hours resume. This guide explains how Working Hours operates and how to configure it for your Conversation AI agents.
TABLE OF CONTENTS
- What is Working Hours for Conversation AI?
- Key Benefits of Working Hours for Conversation AI
- Prerequisites and Limitations
- How Working Hours Operates
- How To Setup Working Hours for Conversation AI
- After-Hours Options
- Frequently Asked Questions
- Related Articles
What is Working Hours for Conversation AI?
Working Hours lets you control when a Conversation AI agent actively responds to customers. Instead of allowing the agent to respond at any time, you can assign specific working days and hours to each agent.
You can also decide which communication channels follow the schedule and whether the schedule uses each contact's local timezone or your business timezone.
Working Hours is configured per agent. Different Conversation AI agents can follow different schedules based on how your business operates.
Key Benefits of Working Hours for Conversation AI
Working Hours helps align AI availability with your operating schedule while giving customers a clear experience outside normal business hours.
- Flexible Scheduling: Set different working hours for each day and add multiple time slots to support breaks or split shifts.
- Channel-Specific Control: Apply Working Hours to selected channels while allowing unselected channels to continue responding normally.
- Timezone Flexibility: Run the schedule using each contact's local timezone or your business timezone.
- Ongoing Conversation Support: Allow an agent to continue an existing conversation after closing time until the conversation becomes inactive.
- After-Hours Acknowledgment: Send a customized Off-Hours Auto-Reply when a customer contacts your business outside the configured schedule.
- Team Notifications: Notify supported recipients when customers message after hours.
- Contact Organization: Automatically apply selected tags to contacts who reach out after hours.
- Automatic Reopening Follow-Up: Follow up when business hours resume if the customer has not already received a response.
Prerequisites and Limitations
Understanding how Working Hours interacts with your existing Conversation AI configuration helps ensure your agents behave as expected across each selected channel.
Before configuring Working Hours:
- Working Hours is currently available through HighLevel Labs.
- Enable the feature from Settings → Labs before configuring it for your agents.
- Working Hours is configured separately for each Conversation AI agent.
Keep these behaviors in mind:
- Working Hours is optional. If it is not enabled, the agent continues responding according to its existing configuration.
- Working Hours applies only to the channels selected in the agent's schedule.
- Channels that are not selected continue responding normally.
- In Suggestive Mode, AI suggestions can still be generated for your team after Working Hours.
- When Followup Hours is also configured for Advanced Follow-Up, the agent's Working Hours takes priority for channels included in the Working Hours schedule.
- Agents can still be manually activated outside their Working Hours when needed through the conversation panel.
How Working Hours Operates
Working Hours determines when an agent can actively respond on the channels included in its schedule. Understanding what happens during and outside those hours helps you configure the right experience for customers and your team.
During Working Hours
During the configured schedule, the agent responds to customer messages on selected channels according to the agent's existing settings.
Outside Working Hours
Outside the configured schedule, the agent does not actively respond on channels included in Working Hours.
Channels that are not included in the Working Hours schedule continue operating according to their existing configuration.
Ongoing Conversations
You can allow an agent to continue replying after closing time when the conversation began during Working Hours.
When enabled, the agent continues the ongoing conversation until the conversation becomes inactive.
Per-Agent Schedules
Working Hours is configured individually for each agent, allowing different agents to follow different schedules.
For example, one agent can follow standard weekday business hours while another uses a different schedule based on its role or audience.
Suggestive Mode
Suggestive Mode continues to help your team even when the agent is outside its Working Hours.
AI suggestions can still be generated after Working Hours for team members to review and send.
Manual Activation
Working Hours does not prevent your team from manually activating an agent when an exception is needed.
Agents can still be manually activated outside their Working Hours through the conversation panel.
How To Setup Working Hours for Conversation AI
Configure Working Hours from the selected agent's Deploy settings. First enable the Labs feature, then choose the channels, timezone, schedule, and after-hours behavior that should apply to the agent.
Step 1: Enable Working Hours in Labs
Working Hours must be enabled from Labs before its configuration options become available for Conversation AI agents.
- From the Sub-Account View, select Settings in the left menu.
- Select Labs.
- Search for Working Hours.
- Enable the Working Hours feature flag.
Step 2: Open the Conversation AI Agent
Open the specific agent you want to manage because Working Hours is configured independently for each agent.
- Return to the Sub-Account View.
- Select AI Agents in the left menu.
- Select Conversation AI.
- Open the Agents List.
- Select the agent you want to configure.
Step 3: Open Working Hours
Working Hours settings are managed from the selected agent's deployment configuration.
- Inside the selected agent, select the Deploy tab.
- Select Working Hours.
Step 4: Enable Active Hours
Active Hours turns the schedule on for the selected agent.
- Turn on Active Hours.
Step 5: Select Channels
Channel selection lets you decide where the Working Hours schedule applies while allowing other channels to continue operating normally.
Select the channels that should follow the Working Hours schedule.
Supported channels include:
- SMS
- Email
- WhatsApp
- Instagram
- Facebook
- Chat Widget
- Live Chat
- TikTok
Channels you do not select continue responding according to their existing configuration.
Step 6: Choose the Timezone
Timezone selection determines which local time HighLevel evaluates against the Working Hours schedule.
Choose one of the following options:
- Contact Timezone: Uses the individual contact's local timezone.
- Business Timezone: Uses the business timezone for the schedule.
Step 7: Configure Working Days and Hours
Configure the days and times when the agent should actively respond.
- Select the working days for the agent.
- Set the applicable start and end times for each day.
- Add multiple time slots when the agent needs breaks, split shifts, or separate availability periods.
Different days can use different schedules.
Step 8: Configure After-Hours Options
After-hours options determine what HighLevel should do when customers reach out outside the selected agent's schedule.
Configure any applicable options:
- Continue Ongoing Conversations
- Off-Hours Auto-Reply
- Team Notifications
- Contact Tags
- Follow Up When Business Hours Resume
Step 9: Save the Schedule
Saving applies the configured schedule and after-hours behavior to the selected agent.
- Review the selected channels, timezone, schedule, and optional after-hours settings.
- Click Save.
The agent now follows the configured Working Hours for the selected channels.
After-Hours Options
After-hours settings help acknowledge, organize, and follow up with customers even when the Conversation AI agent is outside its active schedule.
Continue Ongoing Conversations
This option helps prevent an active customer conversation from stopping immediately when the configured closing time arrives.
Enable Continue Ongoing Conversations when you want the agent to continue a conversation that began during Working Hours.
After closing time, the agent can continue replying until the conversation becomes inactive.
Off-Hours Auto-Reply
Off-Hours Auto-Reply acknowledges customers even when the agent is not actively responding.
Enable Off-Hours Auto-Reply and enter the message customers should receive outside Working Hours.
You can personalize the message using supported custom values.
The Off-Hours Auto-Reply triggers once per closed period. Customers do not receive the same acknowledgment for every message they send after hours.
Team Notifications
Team Notifications help make internal users aware of customers who contact the business outside the AI agent's schedule.
Enable notifications and select the appropriate recipients.
Supported recipients include:
- Admins
- Users
- Assigned users
- Selected team members
- Custom email addresses
Notifications trigger once per closed period.
Contact Tags
Contact Tags make it easier to identify, filter, and follow up with customers who contacted the business after hours.
Select the tags that should automatically be added when a contact messages outside Working Hours.
Tags are applied once per closed period.
Follow Up When Business Hours Resume
This option helps ensure an after-hours inquiry is not forgotten when the business reopens.
Enable Follow Up When Business Hours Resume to automatically send a follow-up when the next working period begins.
The follow-up is skipped if the customer has already received a response from either the Conversation AI agent or a team member.
Frequently Asked Questions
Q: What happens if I do not enable Working Hours?
Working Hours is optional. If it is not enabled, the agent continues responding according to its existing configuration.
Q: Do Working Hours apply to every channel?
No. Working Hours applies only to the channels selected during configuration. Other channels continue operating normally.
Q: Can different Conversation AI agents have different Working Hours?
Yes. Working Hours is configured per agent, so each agent can use a different schedule.
Q: Can Suggestive Mode still generate suggestions outside Working Hours?
Yes. Suggestive Mode can continue generating AI suggestions after Working Hours for your team.
Q: What happens if Advanced Follow-Up also has Followup Hours configured?
The agent's Working Hours takes priority for channels included in the agent's Working Hours schedule.
Q: Can I manually activate an agent outside its Working Hours?
Yes. An agent can still be manually activated outside its Working Hours through the conversation panel.
Q: Will customers receive an Off-Hours Auto-Reply for every message they send?
No. The Off-Hours Auto-Reply triggers once per closed period.
Q: Will the business-hours follow-up send if somebody already responded to the customer?
No. The follow-up is skipped if the customer has already received a response from either the AI agent or a team member.
Related Articles
- Auto Follow-Up in Conversation AI
- Bot Status for Individual Contacts
- How to Manage Conversation AI Bot Channels and Routing
- Conversation AI Public API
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
Bot Status for Individual Contacts
-
Conversation AI Agents Dashboard
-
Conversation AI- Bot Snapshots
-
Cancellation and Rescheduling of Appointments in Form Based Bots
-
Managing Granular Permissions For Conversation AI Agents
-
Conversation AI Flow Builder
Related Articles
-
Conversation AI - Outbound
-
Conversation AI - Auto Follow-Up Action
-
How to Test Outbound Conversations in Conversation AI
-
How to Build Conversation AI Bots with Flow Builder
-
How to Use AI to Build Conversation AI Agents
-
Overview of Voice AI Agents
X
0 of 0
Home
Knowledge base
