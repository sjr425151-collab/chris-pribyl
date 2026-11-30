<!-- evidence capture: untrusted third-party content -->
- url: https://help.gohighlevel.com/support/solutions/articles/155000008417-knowledge-base-web-crawler-sitemap-powered-url-selection
- final_url: https://help.gohighlevel.com/support/solutions/articles/155000008417-knowledge-base-web-crawler-sitemap-powered-url-selection
- http_status: 200
- accessed: 2026-11-30T06:37:39.905Z
- sha256_raw: 283806323fb17a70d49d949c587a67585332b6cd69cb5c573f367af707d67506
- title: Knowledge Base Web Crawler Sitemap-Powered URL Selection : HighLevel Support Portal
- page_modified: Modified on: Mon, 10 Aug, 2026 at 6:26 AM

---

-
Knowledge Base Web Crawler Sitemap-Powered URL Selection : HighLevel Support Portal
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
- Getting Started w/ HighLevel
- Website & Content
-
...
- Knowledge base
- Getting Started w/ HighLevel
- Website & Content
- Knowledge Base Web Crawler Sitemap-Powered URL Selection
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
Knowledge Base Web Crawler Sitemap-Powered URL Selection
Modified on: Mon, 10 Aug, 2026 at 6:26 AM
Knowledge Base
Knowledge Base Web Crawler Sitemap-Powered URL Selection
Choose exactly which website pages to train into your Knowledge Base with sitemap preview, live quota tracking, and full discovery crawl options
What You'll Learn
This guide explains how sitemap-powered URL selection gives you precise control over which website pages are trained into your HighLevel Knowledge Base. You'll learn how the sitemap preview modal, discovery crawl, and URL quota tools make web training faster, clearer, and more efficient.
By the end of this article, you'll be able to preview discovered URLs, curate exactly which pages to train, monitor crawl and training progress with live operation cards, and recover from failed URLs without re-running entire crawls.
Table of Contents
1
What is Sitemap-Powered URL Selection?
2
Key Benefits
3
Where to Find the Web Crawler
4
URL Selection Modes
5
Select Pages to Train Modal
6
Page Quota Counter
7
Discover by Crawling
8
Monitor Crawling and Training Progress
9
Retry Failed URLs
10
How to Train Website Pages Using Sitemap-Powered URL Selection
11
Frequently Asked Questions
12
Related Article
1
What is Sitemap-Powered URL Selection?
Sitemap-powered URL selection is an updated Web Crawler workflow that lets you preview and select website pages before training them into a Knowledge Base. When HighLevel finds sitemap URLs for a website, the "Select Pages to Train" modal displays available pages so you can choose only the URLs that should be used as Knowledge Base content.
This is useful when a website has many pages, but only some pages are relevant for AI answers. You can search, paginate, select individual URLs, review available page quota, and train selected pages from one modal. If a needed page is missing from the sitemap results, "Discover by Crawling" can be used as a fallback to find pages by following links from the website.
2
Key Benefits
Choosing specific website pages gives you better control over what your Knowledge Base learns from. This helps reduce irrelevant content, avoid unnecessary page usage, and make website training easier to monitor.
Precise page selection — Choose the exact website URLs you want to train instead of training pages blindly.
Faster setup — Use sitemap results, search, pagination, and row controls to find relevant pages quickly.
Better quota visibility — Review how many pages are selected and how many pages are available before training.
Fallback discovery — Use "Discover by Crawling" when sitemap results are missing pages.
Clearer progress tracking — Monitor crawling and training progress from the operation card.
Manual retry support — Retry failed URLs when training does not complete successfully.
3
Where to Find the Web Crawler
The Web Crawler is available inside a Knowledge Base and is used to train website content. Website sources can help AI tools answer questions using selected public website pages.
To find the Web Crawler:
- Go to AI Agents in HighLevel
- Open Knowledge Base
- Select the Knowledge Base you want to update
- Click the Web Crawler tab
- Click Add Website to add a new website source
The Web Crawler tab shows website sources, trained page statuses, updated timestamps, and page-level actions.
4
URL Selection Modes
URL selection modes determine how HighLevel looks for pages related to the URL you enter. Choosing the right mode helps narrow the page list before selecting URLs to train.
Exact URL
Single-page training
Uses a specific page URL. Ideal for training one specific page without browsing a larger list.
All URLs with this Path
Path-based discovery
Finds pages under a specific website path (e.g., /help, /docs, /support). Helpful when only a specific section should be used for Knowledge Base training.
All URLs in this Domain
Domain-wide discovery
Finds pages across the selected domain. Ideal when most of your site is relevant (e.g., documentation sites, small marketing websites). The sitemap modal lets you deselect irrelevant sub-areas.
5
Select Pages to Train Modal
The "Select Pages to Train" modal is the core interface for sitemap-powered URL selection. It surfaces all discovered URLs in a structured table so you can quickly review, filter, and choose which pages belong in your Knowledge Base before any training occurs.
Within this modal, you can move from "train everything" to a deliberate, curated set of URLs—especially important for large or complex sites where only some pages are relevant to customers.
Modal Features
What you'll see in the modal
The modal includes:
- Sitemap-found page count (e.g., "Sitemap found — 426 pages")
- Selected page counter (e.g., "0 selected of 3995 available")
- Search field to filter URLs by keyword or path
- Individual page checkboxes for selection
- Select-all option to quickly choose all listed URLs
- Rows per page selector (e.g., 10, 25, 50)
- Pagination controls to navigate large lists
- "Discover by Crawling" button for deeper discovery
- "Train Selected" button to start training chosen URLs
Performance
UI performance improvements
Changing the page number, adjusting the number of rows per page, or updating the search query refreshes only the URL list. The modal itself stays open and responsive while you work through long lists (thousands of URLs) in just a few seconds.
6
Page Quota Counter
The quota counter helps prevent surprises before training begins. It shows how many pages are selected and how many pages are available for training based on the Knowledge Base limit.
Managing your URL quota is crucial for a healthy Knowledge Base. HighLevel lets you train up to a fixed number of web URLs per Knowledge Base (such as 4,000 URLs) and tracks which URLs are already part of your training data. The live quota counter keeps you within this limit without guesswork.
Counter Behavior
How the quota counter works
The counter displays a running tally such as "120 of 3,995 available".
It updates instantly as you:
- Select or deselect URLs in the modal
- Include or exclude previously trained URLs
The counter automatically accounts for URLs already present in your Knowledge Base, showing how much capacity remains for new pages.
Benefits
Practical benefits
- Avoids mid-training errors caused by exceeding your URL limit
- Encourages curating only high-value URLs instead of training entire domains by default
- Makes it easy to plan for future additions, reserving quota for new product pages or documentation
7
Discover by Crawling
"Discover by Crawling" is a fallback option when sitemap results are missing pages or when the sitemap does not include everything you need. Instead of relying only on sitemap results, this option follows links from the website to discover additional pages.
This option pairs with the Enhanced Web Crawler's advanced link discovery, which supports recursive sitemap crawling, zipped sitemap files, and dynamic link detection.
When to Use
When to use "Discover by Crawling"
- The page you need is missing from the sitemap list
- Your site has no sitemap or an incomplete sitemap
- Key pages are only accessible through navigation menus, accordions, or other interactive elements
- You've recently added new sections that aren't yet reflected in the sitemap
- You want maximum coverage up to your URL limit
Behavior
How "Discover by Crawling" works
- Starts from your domain or path seed and follows internal links within the allowed scope
- Respects navigation boundaries and root-domain rules to prevent crawler drift
- Updates the URL list in the modal as additional pages are discovered
- Operation cards show progress like "Crawling — 42 pages found so far"
- May take longer than sitemap-powered selection because it explores links actively
8
Monitor Crawling and Training Progress
Operation cards give you real-time visibility into what the Web Crawler is doing and how your training run is progressing. This transparency is especially important for large sites or deep discovery crawls.
Rather than leaving you guessing, the UI surfaces status messages and counts that persist across page refreshes and tab switches.
Card Content
What operation cards typically show
- Crawling progress with status messages
- Training progress (e.g., "Training 5 of 5")
- Number of pages found during crawling
- Number of pages trained successfully
- Current operation status (in progress, completed, or failed)
- Visual progress indicators showing completion percentage
Importance
Why this matters
- You can safely navigate away from the page or switch tabs without interrupting the crawl or losing visibility
- When troubleshooting, you can quickly see whether issues happened during discovery, training, or both
- Non-technical team members get an easy, readable view of "what's happening now" with Knowledge Base training
9
Retry Failed URLs
Not every URL will train successfully on the first attempt—pages can time out, respond slowly, or temporarily fail due to external conditions. Manual retry tools let you recover from these failures without re-running the entire crawl.
The operation results provide a reliable way to identify and selectively retry problem pages.
Retry Process
How manual retry works
If a page fails during crawling or training:
- Open the Knowledge Base and go to the Web Crawler tab
- Review the website source or page list for failed URLs
- Use the page-level retry or refresh action when available
- Monitor the operation card until the retry completes
Best Practices
Best practices for handling failures
Check the URL itself first
Verify the page loads correctly in a browser (no 404s, redirect loops, or login walls).
Retry in smaller batches
If multiple URLs failed, try retraining a subset to spot patterns.
Combine with Auto Refresh
Once URLs are successfully trained, you can enable Auto Refresh to keep them updated automatically.
10
How to Train Website Pages Using Sitemap-Powered URL Selection
Proper setup ensures your Knowledge Base trains only the pages that are useful for AI answers. Start by selecting a website source, choose the right URL mode, and review the sitemap-powered page list before training.
Step 1
Open Your Knowledge Base
- Go to AI Agents → Knowledge Base in your sub-account
- Open an existing Knowledge Base or create a new one
- Select the Web Crawler tab
Step 2
Add a Website Source
- Click + Add Website
- Choose the URL selection mode:- Exact URL (for single pages)
- All URLs with this Path (for path-based training)
- All URLs in this Domain (for domain-wide training)
- Enter the starting URL (including https://)
- Click Select Pages to Train
Step 3
Review the Sitemap Preview Modal
- HighLevel fetches the sitemap and displays discovered URLs
- The modal shows the sitemap-found page count (e.g., "Sitemap found — 426 pages")
- Review the URL list to see what pages are available
Step 4
Search, Filter, and Select URLs
- Use the search bar to find URLs by keyword or path
- Adjust rows per page if working with a large site
- Navigate with pagination controls to browse the full list
- Check boxes next to URLs you want to train
- Use the "Select all" checkbox for bulk selection when appropriate
- Deselect any irrelevant URLs
- Watch the quota counter (e.g., "120 of 3,995 available") to stay under your limit
Step 5 (Optional)
Run Discover by Crawling
If needed pages are missing from the sitemap or your sitemap is incomplete:
- Click Discover by Crawling
- Allow the crawler time to explore internal links
- As new URLs appear in the table, refine selections using search and checkboxes
- Monitor the operation card for crawl progress messages
Step 6
Train the Selected URLs
- Confirm your URL selections and verify the quota counter
- Click Train Selected
- An operation card appears showing training progress
- You can safely navigate to other tabs—the operation continues in the background
Step 7
Review Results and Retry Failed URLs
- Once training completes, review the trained URL list
- Check for any failed URLs
- If URLs failed, use the page-level retry/refresh action when available
- Test your Knowledge Base using the retrieval tester to confirm content is retrievable
11
Frequently Asked Questions
Q: What is sitemap-powered URL selection?
A: It is a Web Crawler workflow that shows available website URLs from a sitemap so you can choose which pages to train into the Knowledge Base.
Q: Does sitemap-powered URL selection change my URL limit per Knowledge Base?
No. Your overall per-Knowledge Base URL limit remains the same (for example, up to 4,000 web URLs). The new experience simply makes it easier to see how many URLs you have left and avoid overshooting the limit while selecting pages.
Q: When should I use sitemap preview vs. "Discover by Crawling"?
Use the sitemap preview when your website's sitemap is accurate and covers the sections you care about—this is usually faster and lighter. Use "Discover by Crawling" when you suspect the sitemap is missing sections, your site is highly dynamic, or important content is only reachable through navigation and interactive components.
Q: Can I search the list of pages before training?
Yes. Use the search field in the "Select Pages to Train" modal to find specific pages or URL paths.
Q: Can I select all pages at once?
Yes. Use the "Select all" checkbox in the modal. Review your available quota before training all pages.
12
Related Articles
- Knowledge Base - Web Crawler
- Web URLs and Links
- Knowledge Base Overview
- Auto Refresh of Knowledge Base Trained Links
- Knowledge Base Retrieval Tester
- Training Your Conversation AI Bot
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
Getting Started - Launch a Website From Template
-
Getting Started - Launch a Website from Blank
-
​ Disable or Enable the Mandatory Profile Modal for Community Members
-
Knowledge Base Web Crawler Sitemap-Powered URL Selection
Related Articles
-
Knowledge Base - Web Crawler
-
Training Your Conversation AI Bot
-
Create and Attach Knowledge Bases with Ask AI
-
Review and Edit Website Content Used by Conversation AI
-
Conversation AI - New Knowledge Sources & Quality Upgrades
-
Web URLs and Links
X
0 of 0
Home
Knowledge base
