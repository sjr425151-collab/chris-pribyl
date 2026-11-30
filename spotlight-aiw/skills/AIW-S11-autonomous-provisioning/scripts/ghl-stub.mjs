// Local GHL stub server for executor tests. It exercises the executor's REAL HTTP request path on localhost.
// FIDELITY WARNING: this models only the documented request shapes AIW uses. Its response shapes and
// behaviors are ASSUMPTIONS, so passing tests prove executor logic, not GHL behavior (live tests: AUTH-002).
import http from "node:http";
import { randomUUID } from "node:crypto";

export function startStub({ failures = {}, snapshotWorkflows = [], customFields = [], latencyMs = 0, transactions = {}, contacts = {} } = {}) {
  const db = { locations: new Map(), calls: [], counts: new Map(), transactions, contacts };
  const loc = (id) => {
    if (!db.locations.has(id)) db.locations.set(id, { customValues: [], kbs: [], faqs: [], agents: [], bots: [], workflows: snapshotWorkflows.map((name) => ({ id: randomUUID(), name, status: "published" })), customFields: customFields.map((fieldKey) => ({ id: randomUUID(), fieldKey })), calendars: [], contacts: [{ id: "c-existing", name: "Existing Customer" }] });
    return db.locations.get(id);
  };
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null;
    const url = new URL(req.url, "http://x");
    const key = `${req.method} ${url.pathname.replace(/\/[0-9a-f-]{36}|\/loc_[A-Za-z0-9]+/g, "/:id")}`;
    db.counts.set(key, (db.counts.get(key) ?? 0) + 1);
    db.calls.push({ method: req.method, path: url.pathname, body, auth: req.headers.authorization });
    const send = (code, obj) => setTimeout(() => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); }, latencyMs);
    if (!req.headers.authorization?.startsWith("Bearer ")) return send(401, { message: "Unauthorized" });
    const f = failures[key];
    if (f && f.includes(db.counts.get(key))) return send(500, { message: "injected failure" });
    const p = url.pathname, q = url.searchParams;
    let m;
    // Sub-accounts
    if (req.method === "POST" && p === "/locations/") { const id = `loc_${randomUUID().slice(0, 8)}`; Object.assign(loc(id), { name: body.name, snapshotId: body.snapshotId }); return send(201, { id, name: body.name }); }
    if (req.method === "GET" && (m = p.match(/^\/locations\/([^/]+)$/))) return db.locations.has(m[1]) ? send(200, { location: { id: m[1], ...db.locations.get(m[1]) } }) : send(404, {});
    // Custom values
    if ((m = p.match(/^\/locations\/([^/]+)\/customValues$/))) {
      const L = loc(m[1]);
      if (req.method === "GET") return send(200, { customValues: L.customValues });
      if (req.method === "POST") { const cv = { id: randomUUID(), name: body.name, value: body.value }; L.customValues.push(cv); return send(201, { customValue: cv }); }
    }
    if ((m = p.match(/^\/locations\/([^/]+)\/customValues\/([^/]+)$/)) && req.method === "PUT") { const cv = loc(m[1]).customValues.find((x) => x.id === m[2]); if (!cv) return send(404, {}); Object.assign(cv, body); return send(200, { customValue: cv }); }
    if ((m = p.match(/^\/locations\/([^/]+)\/customFields$/)) && req.method === "GET") return send(200, { customFields: loc(m[1]).customFields });
    // Knowledge bases
    if (p === "/knowledge-bases/" && req.method === "GET") return send(200, { knowledgeBases: loc(q.get("locationId")).kbs });
    if (p === "/knowledge-bases/" && req.method === "POST") { const kb = { id: randomUUID(), name: body.name }; loc(body.locationId).kbs.push(kb); return send(201, kb); }
    if (p === "/knowledge-bases/faqs" && req.method === "GET") return send(200, { faqs: loc(q.get("locationId")).faqs.filter((x) => x.knowledgeBaseId === q.get("knowledgeBaseId")) });
    if (p === "/knowledge-bases/faqs" && req.method === "POST") { const fq = { id: randomUUID(), ...body }; loc(body.locationId).faqs.push(fq); return send(201, fq); }
    // Voice AI
    if (p === "/voice-ai/agents" && req.method === "GET") return send(200, { agents: loc(q.get("locationId")).agents.map(({ actions, ...a }) => a) });
    if (p === "/voice-ai/agents" && req.method === "POST") { const a = { id: randomUUID(), ...body, actions: [] }; loc(body.locationId).agents.push(a); return send(201, a); }
    if ((m = p.match(/^\/voice-ai\/agents\/([^/]+)$/))) {
      const a = [...db.locations.values()].flatMap((L) => L.agents).find((x) => x.id === m[1]);
      if (!a) return send(404, {});
      if (req.method === "GET") return send(200, a);
      if (req.method === "PATCH") { Object.assign(a, body); return send(200, a); }
    }
    if (p === "/voice-ai/actions" && req.method === "POST") { const a = loc(body.locationId).agents.find((x) => x.id === body.agentId); if (!a) return send(404, {}); const act = { id: randomUUID(), ...body }; a.actions.push(act); return send(201, act); }
    if ((m = p.match(/^\/voice-ai\/actions\/([^/]+)$/)) && req.method === "PUT") { for (const L of db.locations.values()) for (const a of L.agents) { const act = a.actions.find((x) => x.id === m[1]); if (act) { Object.assign(act, body); return send(200, act); } } return send(404, {}); }
    // Conversation AI
    if (p === "/conversation-ai/agents/search" && req.method === "GET") return send(200, { agents: loc(q.get("locationId")).bots });
    if (p === "/conversation-ai/agents" && req.method === "POST") { const locationId = req.headers["x-location-id"]; const b = { id: randomUUID(), ...body }; loc(locationId).bots.push(b); return send(201, b); }
    if ((m = p.match(/^\/conversation-ai\/agents\/([^/]+)$/)) && req.method === "PUT") { for (const L of db.locations.values()) { const b = L.bots.find((x) => x.id === m[1]); if (b) { Object.assign(b, body); return send(200, b); } } return send(404, {}); }
    // Payments (shape per vendored spec; status/amount semantics are ASSUMPTIONS until T-PAY-L1)
    if ((m = p.match(/^\/payments\/transactions\/([^/]+)$/)) && req.method === "GET") return db.transactions[m[1]] ? send(200, db.transactions[m[1]]) : send(404, {});
    if ((m = p.match(/^\/contacts\/([^/]+)$/)) && req.method === "GET") return db.contacts[m[1]] ? send(200, { contact: db.contacts[m[1]] }) : send(404, {});
    // Workflows (read-only, as in GHL)
    if (p === "/workflows/" && req.method === "GET") return send(200, { workflows: loc(q.get("locationId")).workflows });
    send(404, { message: `stub: no route ${req.method} ${p}` });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ url: `http://127.0.0.1:${server.address().port}`, db, close: () => new Promise((r) => server.close(r)) })));
}
