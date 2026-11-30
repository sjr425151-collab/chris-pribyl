<!-- evidence capture: untrusted third-party content -->
- url: https://marketplace.gohighlevel.com/docs/webhook/PlanChange/index.html
- final_url: https://marketplace.gohighlevel.com/docs/webhook/PlanChange/index.html
- http_status: 200
- accessed: 2026-11-30T06:54:02.787Z
- sha256_raw: e7196bd69e1ee2befa05b403f4e7b4a17c20c38277a834971f4c8fb7b7373623
- title: 
- page_modified: 

---

WebhookVersion: v3
On this page
Plan Change
Called whenever user changes the plan for a paid app.
Schema​
{
"type": "object",
"properties": {
"type": {
"type": "string",
"example": "PLAN_CHANGE"
},
"appId": {
"type": "string",
"example": "ve9EPM428h8vShlRW1KT"
},
"locationId": {
"type": "string",
"example": "otg8dTQqGLh3Q6iQI55w"
},
"companyId": {
"type": "string",
"example": "otg8dTQqGLh3Q6iQI55w"
},
"userId": {
"type": "string",
"example": "otg8dTQqGLh3Q6iQI55w"
},
"currentPlanId": {
"type": "string",
"example": "66a0419a0dffa47fb5f8b22f"
},
"newPlanId": {
"type": "string",
"example": "66a0419a0dffa47fb5f8b22f"
}
}
}
Example​
{
"type": "PLAN_CHANGE",
"appId": "ve9EPM428h8vShlRW1KT",
"locationId": "otg8dTQqGLh3Q6iQI55w",
"companyId": "otg8dTQqGLh3Q6iQI55w",
"userId": "otg8dTQqGLh3Q6iQI55w",
"currentPlanId": "66a0419a0dffa47fb5f8b22f",
"newPlanId": "66a0419a0dffa47fb5f8b22f"
}
Tags:- Webhook Events
