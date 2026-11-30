<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000006960-updated-messaging-guidelines-for-the-u-s-canada
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000006960-updated-messaging-guidelines-for-the-u-s-canada
- http_status: 200
- accessed: 2026-11-30T06:36:03.119Z
- sha256_raw: dff661fc669e1446fa598bd65644466585a7185e37f2234b736e790010e5e77c
- title: Updated Messaging Guidelines for the U.S. &amp; Canada : HighLevel Support Portal
- page_modified: Updated Messaging Guidelines for the U.S. &amp; Canada : HighLevel Support Portal 

---

-
Updated Messaging Guidelines for the U.S. & Canada : HighLevel Support Portal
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
- Messaging
-
...
- Knowledge base
- Phone System
- Messaging
- Updated Messaging Guidelines for the U.S. & Canada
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
Updated Messaging Guidelines for the U.S. & Canada
Modified on: Tue, 11 Aug, 2026 at 4:25 AM
Messaging Compliance
A2P & Persona Messaging Requirements- US/Canada
We've simplified A2P requirements across the US and Canada to make messaging more consistent, reliable, and compliant.
Overview
This guide explains the messaging requirements and error codes related to A2P (Application-to-Person) registration and Persona verification for both domestic and international routes. Understanding these rules helps ensure that messages are delivered successfully and that compliance issues are avoided.
Table of Contents
1
Domestic Messaging (Within the US and Canada)
2
International Messaging (US or Canada to Other Countries)
3
Exception: Messaging to the United Kingdom (UK)
4
Key Takeaways
5
Frequently Asked Questions
1
Domestic Messaging (Within the US and Canada)
When sending messages within the United States, Canada, or Puerto Rico, A2P (Application-to-Person) registration is mandatory.
What This Means
Any messages sent between domestic numbers — such as US → US, US → CA, or CA → US/PR — must originate from a registered A2P number. This requirement ensures compliance with carrier regulations aimed at preventing spam and unauthorized messaging.
If A2P registration is missing, messages sent without A2P registration will fail and return the following error:
Error 30034
Number not A2P compliant. Please register for A2P.
Example Scenarios
- A message from a U.S. business number to a U.S. customer → A2P required
- A message from a U.S. number to a Canadian number (or vice versa) → A2P required
Rule for CA → CA Messaging
Numbers Purchased Before March 26, 2025
- A2P registration not required
- Messaging continues as usual
Numbers Purchased On or After March 26, 2025
- Messages can be sent with or without A2P registration
- If A2P registration is not completed, you only need to complete Persona verification
In Summary
All domestic messaging routes require an approved A2P registration for proper delivery — except for CA → CA, where older numbers are exempt and new numbers require either A2P registration or Persona verification.
2
International Messaging (US or Canada to Other Countries)
For messages sent from the US or Canada to international destinations, A2P registration is not required. Just Persona verification is needed for these messages to be delivered successfully.
What This Means
International messaging relies on the sender's verified identity rather than A2P registration. Persona verification confirms that the sender's details have been authenticated and approved.
Message Behavior
- If the sender's persona is verified, the message will be delivered normally. A2P verification would not be required in this case.
- However, if there is no A2P registration and no persona verification, the system will block the message and return an error.
Error 1002
Message blocked. A2P or persona verification needed.
Getting Error 1002? Here's How to Fix It
If Persona verification was not triggered at the time of purchasing your phone number, you can manually trigger it by following these steps:
Step 1
Go to AI Agents.
Step 2
Select Voice AI.
Step 3
Click Enable Outbound Calls.
Step 4
Enable the checkbox for Persona to trigger verification.
You're All Set
Once Persona verification is approved, messaging will resume normally.
Example Scenarios
- Sending from a US number to a customer in France → Allowed (just Persona verification required)
- Sending from a Canadian number to a customer in Australia → Allowed (just Persona verification required)
- Sending without Persona verification → Blocked with Error 1002
Essentially, international messages from US/CA numbers only require Persona verification, not A2P.
3
Exception: Messaging to the United Kingdom (UK)
The UK is a special case in international routing rules.
- Messages from the US to the UK are not allowed and will fail automatically.
- UK-to-UK messaging is permitted.
Error 21612
Message cannot be sent with the current combination of "To" and/or "From" parameters.
4
Key Takeaways
| | Route | Requirement
| Domestic (US / CA / PR) | Always requires A2P registration.
| International (US / CA → Other Countries) | Requires Persona verification only.
| No A2P or Persona | Results in blocked messages with Error 1002.
| US → UK | Not supported; Error 21612 returned.
5
Frequently Asked Questions
Q: What is the difference between A2P registration and Persona verification?
A2P registration approves an application-to-person messaging campaign with carriers and is required for domestic (US/CA/PR) messaging. Persona verification authenticates the sender's identity and is what unlocks international messaging from US/CA numbers.
Q: I'm seeing Error 30034. What should I do?
Error 30034 means your number is not A2P compliant. Complete A2P registration for that number before sending domestic messages, and delivery will resume once registration is approved.
Q: How do I trigger Persona verification if it wasn't done at purchase?
Go to AI Agents → Voice AI, click Enable Outbound Calls, then enable the Persona checkbox to trigger verification. Once approved, messaging resumes normally.
Q: Do I need A2P registration to message international customers?
No. International messages sent from US or Canada numbers only require Persona verification, not A2P registration. As long as your persona is verified, messages are delivered normally.
Q: Why can't I send messages from a US number to the UK?
US-to-UK messaging is not supported and fails automatically with Error 21612. Only UK-to-UK messaging is permitted for this route.
Q: Are Canadian numbers exempt from A2P registration?
Only for CA → CA messaging, and only for numbers purchased before March 26, 2025. Numbers purchased on or after that date can send with A2P registration or, if A2P is not completed, with Persona verification.
Q: What happens if a number has neither A2P registration nor Persona verification?
The message is blocked and the system returns Error 1002. Complete either A2P registration (for domestic routes) or Persona verification (for international routes) to restore delivery.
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
Troubleshooting SMS Delivery Issues
-
How to Send Inbound SMS Notifications via a Workflow
-
Error: The "From" number is not SMS-capable.
-
Troubleshooting: Inbound SMS Showing as Calls or Not Appearing at all.
-
Why Calls or Messages May Appear Incorrectly in Conversations
-
Twilio Error 21610 "Recipient unsubscribed (STOP)" when sending SMS
Related Articles
-
Number Hosting Guidelines for LC Phone Locations
-
International SMS Compliance: UK & Turkey Regulations
-
Updated Messaging Policies for Canadian 10DLC Numbers: A2P Registration Requirements
-
WhatsApp Pricing, Billing, and Rebilling Guide
-
What is A2P 10 DLC: Brand and Campaign Registration
-
How to Prevent SMS Filtering by Carriers: Error 30007
X
0 of 0
Home
Knowledge base
