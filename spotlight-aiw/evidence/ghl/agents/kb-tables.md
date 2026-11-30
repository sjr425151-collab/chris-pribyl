<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000006637-ai-employee-knowledge-base-tables
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000006637-ai-employee-knowledge-base-tables
- http_status: 200
- accessed: 2026-11-30T06:35:59.429Z
- sha256_raw: e332fe473b6f57944d339ed6888bf701467e3c045c2bc3df8116cb86c8d17a9e
- title: Add Tables to Knowledge Base for AI Employees in HighLevel : HighLevel Support Portal
- page_modified: Modified on: Thu, 29 Jan, 2026 at 1:22 PM

---

-
Add Tables to Knowledge Base for AI Employees in HighLevel : HighLevel Support Portal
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
- Knowledge Bases
-
...
- Knowledge base
- AI Employee
- Knowledge Bases
- AI Employee - Knowledge Base Tables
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
AI Employee - Knowledge Base Tables
Modified on: Thu, 29 Jan, 2026 at 1:22 PM
Give your AI Agents instant access to tables! Table Search in HighLevel Knowledge Base lets you upload CSV files and query them with natural-language questions, turning static rows of data into dynamic knowledge your bots can use during conversations.
TABLE OF CONTENTS
- What is Table Search in Knowledge Base?
- Key Benefits of Table Search in Knowledge Base
- How to Setup Table Search in Knowledge Base
- CSV File Requirements
- Semantic Search Intelligence
- Smart Table Processing
- Frequently Asked Questions
- Related Articles
What is Table Search in Knowledge Base?
Table Search adds a new “Table Source” type to HighLevel Knowledge Base. By ingesting CSV files (up to 50,000 rows, 500 columns and select the 20 most relevant columns), the platform semantically indexes every record so your AI bots can answer questions about customers, inventory, transactions, or any other structured data you provide. Unlike keyword search, HighLevel applies semantic similarity matching, allowing users to ask plain-English questions and receive context-aware results.
Key Benefits of Table Search in Knowledge Base
- Natural-language queries: Ask plain-English questions on table data without formulas or filters.
- Semantic search intelligence: Returns accurate, context-aware answers from relevant rows and columns.
- Large CSV support: Handles up to 50,000 rows and 500 columns; select the 20 most relevant for indexing.
- Beyond web/docs: Surfaces structured data that web pages and documents don’t capture well.
- Bot enablement: Lets AI employees handle customer records, product catalogs, KPIs, and similar tabular use cases.
How to Setup Table Search in Knowledge Base
- Open AI Agents → Knowledge Base.
- Edit an existing Knowledge Base, or click Create Knowledge Base and give it a name & description.
- Click Add Source, then choose Tables.
- Upload your CSV file using drag-and-drop or file picker. (Max 50 MB).
- Review detected columns; adjust data types if needed.
- Click Done to index the table. Progress shows chunking status.
- Attach the Knowledge Base to your AI Agent (Chat, Voice, or Workflow AI) as usual.
- Test a sample question like “Which customers have overdue invoices?” to confirm results.
CSV File Requirements
Understanding the file specifications ensures a flawless upload.
- Format: .csv only (UTF-8 recommended)
- Size limits: 50,000 rows and 500 columns per location (select the 20 most relevant columns), upload files up to 50 MB.
- Header row: First row must contain column names
- Data types: Automatic schema detection with 80 % confidence threshold
- Clean data: Remove null values, hidden formulas, merged cells, etc
The CSV can be rejected at several points. For example, if the format of the CSV is accepted, the data itself might still contain an error.
In this case you can inspect the CSV manually in a spreadsheet program or even a text editor.
Semantic Search Intelligence
HighLevel converts each table row into vector embeddings so the bot can “understand” meanings rather than exact words. This enables queries like “Show me customers who complained about billing” or “Which orders shipped overnight last week?” The engine compares the user’s question to every row chunk and returns the most semantically similar matches—no SQL needed.
Smart Table Processing
Behind the scenes, HighLevel:
- Detects column types (text, number, date, etc.) with 80 % accuracy
- Chunks rows into groups of five (max 2,000 characters) for efficient indexing
- Stores chunk metadata so answers can reference the correct records
Frequently Asked Questions
Q: Can I upload Excel (.xlsx) files?
Not yet—export or save your sheet as CSV before uploading.
Q: How soon are new CSV uploads available to bots?
Typically within a few minutes—the indexing progress bar will show when processing is complete.
Q: Does Table Search support filters or sorting in the query?
Filtering, comparison, and sorting features are coming soon; for now, ask descriptive questions or refine with follow-ups.
Q: Will table data appear in the Response Info sidebar?
Yes—rows that informed the answer are cited, so you can verify or edit them on the spot.
Q: Can I restrict table access to specific bots?
Yes—only bots linked to the Knowledge Base containing your Table Source can query it.
Q: How is privacy handled for sensitive CSV data?
Table Sources inherit existing Knowledge Base security; only users with access to that Knowledge Base can see or query the data.
Related Articles
- Conversation AI - New Knowledge Sources & Quality Upgrades
- Knowledge Base Integration for Voice AI Agents
- View & Edit AI Response Info in Conversations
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
Knowledge Base - Web Crawler
-
AI Employee - Knowledge Base Tables
-
Auto Refresh of Knowledge Base Trained Links
-
Knowledge Base - Document & Rich-Text Support
-
Bundle Knowledge Bases with AI Agent Templates
-
Knowledge Base Overview
Related Articles
-
What is the Knowledge Base Retrieval Tester?
-
How AI Agents Use the Knowledge Base Tool to Answer Customer Inquiries
-
Knowledge Base Integration for Voice AI Agents
-
How to Identify and Resolve Voice AI Knowledge Gaps
-
Create and Attach Knowledge Bases with Ask AI
-
Google sheet integration for Knowledge Base
X
0 of 0
Home
Knowledge base
