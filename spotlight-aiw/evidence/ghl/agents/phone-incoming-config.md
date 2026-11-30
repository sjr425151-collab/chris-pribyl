<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000006881-phone-number-edit-configuration-incoming-calls-settings-
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000006881-phone-number-edit-configuration-incoming-calls-settings-
- http_status: 200
- accessed: 2026-11-30T06:35:42.828Z
- sha256_raw: e2e30621e2681fbf457bc868cbfa7922f5cde03ca3b8a7c7396b3343370f295c
- title: Phone Number Edit Configuration | Incoming Call Settings &amp; Timeout Guidance : HighLevel Support Portal
- page_modified: Modified on: Thu, 10 Sep, 2026 at 8:28 AM

---

-
Phone Number Edit Configuration | Incoming Call Settings & Timeout Guidance : HighLevel Support Portal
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
- Phone System
- Phone numbers
-
...
- Knowledge base
- Phone System
- Phone numbers
- Phone Number Edit Configuration (Incoming Calls Settings)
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
Phone Number Edit Configuration (Incoming Calls Settings)
Modified on: Thu, 10 Sep, 2026 at 8:28 AM
The Incoming Call Settings interface centralizes all routing, ringing, voicemail, and backup behaviors for inbound calls into a single configuration view. With the latest enhancement, HighLevel now provides guidance for setting a healthy Incoming Call Timeout, helping ensure calls reach your CRM voicemail instead of carrier voicemail and improving call status accuracy.
TABLE OF CONTENTS
- Overview
- What Is Edit Configuration (Incoming Call Settings)?
- Key Benefits of Incoming Call Settings
- Access Phone Number Edit Configuration
- Basic Details
- Call Forwarding Tab
- Calls Go To (Priority Order)
- Ring More Team Members
- Incoming Call Timeout (New Guidance)
- Recommended Timeout Range
- Backup Behavior
- Understanding Call-Flow Priority
- Frequently Asked Questions
- Related Articles
Overview
The Incoming Call Settings interface puts every factor that can route, intercept, or redirect an inbound call into one consolidated view. This includes call forwarding, team member ringing, IVR, Voice AI, voicemail, and timeout behavior.
By visualizing call-flow priority and surfacing best-practice guidance, this screen makes it easier to diagnose call-flow issues, avoid misconfiguration, and ensure calls are handled correctly.
What Is Edit Configuration (Incoming Call Settings)?
This interface consolidates all inbound call routing logic into a single, easy-to-read window. Each section shows:
- Whether a routing option is enabled
- Which user, number, or system is responsible
- The priority order in which the system evaluates call destinations
This eliminates guesswork when calls do not ring or route as expected.
Key Benefits of Incoming Call Settings
- Full transparency – See exactly which rule answers first, second, and third
- Inline editing – Update most settings without leaving the page
- Clear priority order – Understand how the system evaluates routes
- Faster troubleshooting – Quickly identify misconfigured timeouts or users
- Improved call handling – Reduce missed calls and routing errors
Access Phone Number Edit Configuration
To open Incoming Call Settings:
- Go to Settings → Phone Numbers
- Open the Phone Numbers tab
- Click the three-dot menu next to a phone number
- Select Edit Configuration
Basic Details
On the Basic Details tab, you can configure:
- Friendly Name – Rename the phone number
- Calls Go To – Select the primary team member
- Ring Options – Choose where calls ring simultaneously:
- Web App
- Mobile App
- Phone Number
- VoIP Deskphone
- Call Recording
- Enable or disable recording
- Play a recording disclosure message
Call Forwarding Tab
The Call Forwarding tab controls how calls route when they are not answered immediately.
Calls Go To (Priority Order)
- IVR – Routes calls based on workflow or menu input
- Team Member (1st Priority)
- External Phone Number (2nd Priority)
- Voice AI (3rd Priority)
Only one destination rings at a time, based on priority.
Ring More Team Members
- Enable to ring up to 6 additional users
- Device icons indicate which devices each user has enabled
Incoming Call Timeout (New Guidance)
Incoming Call Timeout controls how long a call rings before moving to a backup destination (Voice AI or Voicemail).
Recommended Timeout Range
HighLevel now provides guidance when this value is outside a healthy range:
- Too high (above ~20 seconds)
- Calls may go to the carrier voicemail instead of CRM voicemail
- Call status may be marked as “Completed” instead of “Voicemail”
- Too low (below ~15 seconds)
- Calls may ring too briefly or fail to connect
- Callers may not have enough time to answer
- Recommended: ~20 seconds
When a value outside the recommended range is entered, a warning message appears to help you choose a healthier duration.
Note: This is guidance only. You can still save values outside the range, but doing so may impact voicemail routing and call status accuracy.Backup Behavior
When the Incoming Call Timeout is reached, calls route to a backup destination:
- Voice AI – Sends the call to an AI agent
- Voicemail – Sends the call to CRM voicemail
Selecting a healthy timeout ensures calls reach CRM voicemail instead of a carrier voicemail system.
Understanding Call-Flow Priority
The system evaluates inbound call routing in a fixed order:
- Workflow, IVR, or automation attached to the number
- User assigned directly to the phone number
- User assigned to the contact record
- Ring Incoming Call to Multiple Users (Ring-All)
- Forwarding number
Only the highest available priority rings. Lower priorities are skipped once a call is answered or routed.
Note: To allow inbound calls from private or anonymous numbers, go to Sub-account Settings > Phone System > Voice > Other Settings > Inbound Calls and enable Allow private calls.
Frequently Asked Questions
Q: Who can access Incoming Call Settings?
Any user with permission to manage Phone Numbers.
Q: Does the new timeout guidance change my call logic automatically?
No. It only displays recommendations. Your configuration is not enforced or overridden.
Q: Why were some calls previously marked “Completed” instead of “Voicemail”?
If a timeout was too high, calls could reach a carrier voicemail instead of CRM voicemail, causing incorrect status.
Q: Does this affect outgoing calls?
No. Outgoing Call Timeout is configured separately and is not impacted by this guidance.
Q: Can I still use very high or low timeout values?
Yes, but it is not recommended due to routing and status accuracy issues.
Related Articles
- Ring Incoming Call to Multiple Users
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
Moving Phone Numbers across accounts (US and International)
-
Moving US numbers from Twilio to LeadConnector(LC)
-
Moving Numbers between Sub-Accounts (Same Agency)
-
Buying a Twilio Number in Your Connected Twilio Account
-
Overview of Phone Number Configuration Options
-
How to buy a toll free number
Related Articles
-
How to Assign LC Phone Numbers to Users
-
Inbound Calls: IVR, AI, Routing & Call Flow Explained
-
Overview of Phone Number Configuration Options
-
Voice AI - How to Configure Inbound Call Flow
-
How to Set Up Verified Caller ID (Use your number for Voice Calls)
-
Ring Incoming Calls to Multiple Users
X
0 of 0
Home
Knowledge base
