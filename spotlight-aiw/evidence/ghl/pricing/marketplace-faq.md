<!-- evidence capture: untrusted third-party content -->
- url: https://marketplace.gohighlevel.com/docs/oauth/Faqs/index.html
- final_url: https://marketplace.gohighlevel.com/docs/oauth/Faqs/index.html
- http_status: 200
- accessed: 2026-11-30T06:36:08.296Z
- sha256_raw: 3eefc99a49c58a92c166851e5a9f48a3f11a3288a6ffb97ef7494ade9d6495d7
- title: 
- page_modified: 

---

Version: v3
On this page
FAQs
Here you will find answers to commonly encountered questions.
If you are having trouble and cannot find a suitable answer, please reach out to support.
How do I listen to webhook events?​
For listening to the webhook events -
- Register for an app.
- Go to the app settings and update the webhook url (where you want to listen for events)
- Under the settings, also add the scope needed for the webhook event under the scopes section.
- Ask the location/agency admin to go to the app page in marketplace and click on "Add App".
- Select the location, it will redirect you to the redirect uri with the authorization code.
- Use the authorization code to get the access token.
- You would start receiving the webhook event for the location.
How long are the access tokens valid?​
The access tokens are valid for a day. After that, you can use the refresh token to get a new access token which will be valid for another day.
How long are the refresh tokens valid?​
The refresh tokens are valid for a year unless they are used. If they are used, the new refresh token is valid for a year as well.
How should we handle token expiry?​
You should:
- Make a request to any of our APIs using the accessToken.
- If you get a response saying that the token is expired, refresh the token using our API and save the new access token and refresh token in your database.
- Make the request again with the new accessToken.
You can write a wrapper function on your end to achieve this. You can use it for all the API calls you make to our APIs.
What are current rate limits for API 2.0?​
A burst limit of 100 API requests per 10 seconds and a daily limit of 200,000 API requests, counted per Marketplace app per resource (Location or Company).
See Rate Limits for the response headers that report your usage and a worked example.
