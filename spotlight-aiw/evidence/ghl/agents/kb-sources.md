<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000006456-conversation-ai-new-knowledge-sources-quality-upgrades
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000006456-conversation-ai-new-knowledge-sources-quality-upgrades
- http_status: 200
- accessed: 2026-11-30T06:36:00.255Z
- sha256_raw: dfe420ca350e395e9835864f17568dcf429650e1f9ac457539ab1d1ff1d67300
- title: New Knowledge Sources &amp; Quality Upgrades for Conversation AI : HighLevel Support Portal
- page_modified: Modified on: Fri, 29 May, 2026 at 4:14 AM

---

-
New Knowledge Sources & Quality Upgrades for Conversation AI : HighLevel Support Portal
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
- Conversation AI - Training Bots
-
...
- Knowledge base
- AI Employee
- Conversation AI - Training Bots
- Conversation AI - New Knowledge Sources & Quality Upg...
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
Conversation AI - New Knowledge Sources & Quality Upgrades
Modified on: Fri, 29 May, 2026 at 4:14 AM
This guide explains HighLevel’s Knowledge Source and retrieval quality upgrades for Conversation AI. You can use tables, rich-text entries, file uploads, and an improved retrieval pipeline to help AI agents provide more accurate, context-aware answers at scale.
TABLE OF CONTENTS
- What is the New Knowledge Sources Support?
- Key Benefits of Knowledge Sources Support & Quality Upgrades
- Smarter Retrieval with Re-Ranking
- Expanded Data Type Support
- Crystal-Clear Source Attribution
- How To Setup & Use Knowledge Sources Support
- Frequently Asked Questions
- Related Articles
What is the New Knowledge Sources Support?
HighLevel Knowledge Bases support multiple source types, including tables, rich text, file uploads, FAQs, web crawler sources, and web search sources. Conversation AI can use these sources to retrieve relevant information before generating a response. Retrieval improvements, including re-ranking, help prioritize the most relevant chunks so responses are more accurate and easier to review.
Key Benefits of Knowledge Sources Support & Quality Upgrades
- Higher answer accuracy: Automatic re-ranking ensures the most relevant information is retrieved before generating a response.
- Faster rollout: Add or replace data sources instantly without the need for retraining from scratch.
- Flexible training: Support for spreadsheets, rich-text documents, PDFs, and more expands what your AI can learn from.
- Total transparency: Every response includes clickable source links in the Response Info side drawer for full visibility.
Smarter Retrieval with Re-Ranking
A lightweight ranking layer now sits between search and answer generation. After the initial vector search returns potential matches, the re-ranker scores each chunk for semantic closeness to the user’s question and sends only the top-ranked passages to the LLM. The result is fewer hallucinations and tighter, on-topic replies.
Expanded Data Type Support
Your Knowledge Base can include several source types:
- Tables: Upload CSV files so AI can reference structured data such as pricing grids, product lists, customer records, or service details.
- Rich Text: Add manually written content directly in the editor, including documentation, policies, instructions, and FAQs.
- File Upload: Upload supported document files such as DOC, DOCX, and PDF. Text is extracted and indexed; embedded images are skipped.
- Web Crawler, FAQ, and Web Search: Use additional Knowledge Base source types when you want AI to reference website content, question-and-answer content, or web-based information.
Crystal-Clear Source Attribution
Every AI response inside Conversations shows a “Response Info” icon. Click it to open the side drawer and view:
- The exact knowledge chunk(s) used.
- File or URL name, FAQ label, and timestamp.
- Quick-edit options to correct or replace the source on the fly.
How To Setup & Use Knowledge Sources Support
Step 1: Create or Open a Knowledge Base
- Sign in to your sub‑account.
- From the left‑hand menu, click on the AI Agents tab.
- Click on the Knowledge Base tab.
- Click + Create Knowledge Base button to create a new one.
- or Edit an existing Knowledge Base by clicking the Knowledge Base name, or click the three dots and choose Edit.
Step 2: Add Knowledge Sources
- Click + Add Source button.
- Choose the source type you want to add, such as Tables, Rich Text, File Upload, FAQ, Web Crawler, or Web Search, depending on the Knowledge Base content you want the AI to use.
- Upload Tables, Files or add Rich Text.
Step 3: Attach the Knowledge Base to a Conversation AI Bot
- In AI Agents, click Conversation AI.
- Click on the Agent List tab.
- To create a new bot, click + Create Bot. (Check out our detailed guide on Setting Up Conversation AI)
- To edit an existing bot, click the bot’s name, or click the three dots and choose Edit.
- Click on the Bot Training tab
- In Knowledge Base, select the Knowledge Base you just created or updated (including the new Rich Text, Tables, and Files sources).
Step 4: Test Knowledge Base Retrieval
- Go to AI Agents → Knowledge Base and open the Knowledge Base you want to test.
- Wait for newly added or updated content to finish processing or indexing.
- Open the Knowledge Base Retrieval Tester.
- Enter realistic customer-style questions.
- Review the answer and retrieved sources.
- Update your Knowledge Base if sources are missing, incomplete, outdated, or irrelevant.
- Retest the same question to confirm the correct content is retrieved.
- After retrieval looks correct, test the full Conversation AI bot experience from the bot testing window.
Step 5: Inspect Which Knowledge Chunks Powered the Reply
- From your sub‑account dashboard, go to Conversations.
- Open a conversation where the Conversation AI bot posted a reply.
- Next to that AI message, click AI Response Info button.
- Open Knowledge Chunks to see up to three chunks used for that answer.
Frequently Asked Questions
Q: Do I need to retrain the bot after adding a file, table, or other Knowledge Base source?
No. After the source is saved and processing/indexing is complete, the Knowledge Base can retrieve the updated content. For best results, use the Knowledge Base Retrieval Tester to confirm the new source is being retrieved before relying on it in live conversations.
Q: What file types are supported?
PDF, DOC/DOCX, PPT/PPTX, TXT, and CSV (for tables).
Q: What is the maximum number of columns that can be parsed in a table?
Import CSV files with up to 500 columns and select the 20 most relevant columns
Q: Can I combine tables, rich text, and URLs in one knowledge base?
Absolutely. The retrieval pipeline treats every chunk equally, then re-ranks for best match.
Related Articles
- Conversation AI Bot - Explained
- Setting Up Conversation AI
- Training Your Conversation AI Bot
- Conversation AI Agents Dashboard
- How to Use Conversation AI to Book Appointments
- AI Agents Knowledge Base Tables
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
Web URLs and Links
-
Conversation AI: New Query Detection Flow
-
Review and Edit Website Content Used by Conversation AI
-
Response Info for your AI message
-
How to Use Knowledge Base Triggers in Conversation AI
-
Conversation AI - New Knowledge Sources & Quality Upgrades
Related Articles
-
How to Use Knowledge Base Triggers in Conversation AI
-
What is the Knowledge Base Retrieval Tester?
-
Response Info for your AI message
-
Review and Edit Website Content Used by Conversation AI
-
AI Employee - Knowledge Base Tables
-
Conversation AI Bot Explained
X
0 of 0
Home
Knowledge base
