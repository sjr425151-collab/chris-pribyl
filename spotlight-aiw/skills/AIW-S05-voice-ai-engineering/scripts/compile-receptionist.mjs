#!/usr/bin/env node
// AIW Front Desk compiler: business profile + template → ordered GHL provisioning plan.
// Pure and deterministic. It performs NO network calls; an executor (AIW-S11) resolves {{ref:...}}
// placeholders from earlier operation results and sends the requests under an active authorization.
// Usage: node compile-receptionist.mjs <profile.json> [template.json]   → prints the plan JSON
import { readFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { validateSchema } from "../../../tools/validate-skills.mjs";
import { validateRequest } from "../../../tools/openapi-validate.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const profileSchema = JSON.parse(readFileSync(path.join(ROOT, "schemas", "business-profile.schema.json"), "utf8"));
const DEFAULT_TEMPLATE = path.join(ROOT, "templates", "front-desk", "0.1.0", "template.json");

const INDUSTRY_LABEL = { "home-services": "home services", "professional-services": "professional services", "personal-care": "personal care", "auto-services": "auto services", "marketing-agency": "marketing agency", "other-eligible": "local" };
const ref = (k) => `{{ref:${k}}}`;
const fill = (s, vars) => s.replace(/\{\{([a-z_.]+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));

export function hoursText(weekly) {
  const fmt = (t) => { const [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "pm" : "am"; return `${((h + 11) % 12) + 1}${m ? ":" + String(m).padStart(2, "0") : ""}${ap}`; };
  return weekly.map((w) => `${w.day[0]}${w.day.slice(1, 3).toLowerCase()} ${fmt(w.open)}–${fmt(w.close)}`).join("; ");
}

/** Converts weekly hours to GHL agentWorkingHours (used only when the agent answers after hours only). */
function workingHours(profile) {
  if (profile.hours.agent_answers !== "after_hours_only") return [];
  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  return days.map((d) => {
    const open = profile.hours.weekly.find((w) => w.day === d);
    if (!open) return { dayOfTheWeek: d, intervals: [{ startHour: 0, startMinute: 0, endHour: 23, endMinute: 59 }] };
    const o = toMin(open.open), c = toMin(open.close), iv = [];
    if (o > 0) iv.push({ startHour: 0, startMinute: 0, endHour: Math.floor(o / 60), endMinute: o % 60 });
    if (c < 1439) iv.push({ startHour: Math.floor(c / 60), startMinute: c % 60, endHour: 23, endMinute: 59 });
    return { dayOfTheWeek: d, intervals: iv };
  });
}

export function compile(profile, template) {
  const perr = validateSchema(profileSchema, profile);
  if (perr.length) throw new Error(`invalid business profile:\n  ${perr.join("\n  ")}`);
  const b = profile.business;
  const emergencyKey = profile.escalation.emergency_guidance === "call_911_or_utility" ? "emergency_call_911_or_utility" : "emergency_call_911";
  const fixed = {
    disclosure: fill(template.fixed_text.disclosure, { "business.name": b.name, recording_clause: profile.policies.recording === "on_with_disclosure" ? template.fixed_text.recording_clause_on : template.fixed_text.recording_clause_off }),
    emergency: template.fixed_text[emergencyKey],
  };
  const transferOn = profile.escalation.urgent_transfer && Boolean(profile.phones.transfer_line);
  const vars = {
    "business.name": b.name, "business.industry_label": INDUSTRY_LABEL[b.industry], "business.city": b.city, "business.state": b.state,
    "business.short_description": b.short_description ?? "", "business.service_area": b.service_area ?? `${b.city}, ${b.state} area`, "business.timezone": b.timezone,
    hours_text: hoursText(profile.hours.weekly),
    services_text: profile.services.map((s) => `${s.name}${s.approved_price_statement ? ` (approved pricing wording: "${s.approved_price_statement}")` : " (no approved pricing — never quote)"}`).join("; "),
    "fixed.disclosure": fixed.disclosure, "fixed.emergency": fixed.emergency,
    transfer_rule: transferOn ? template.transfer_rule_on : template.transfer_rule_off,
  };
  const prompt = fill(template.prompt.join("\n"), vars);
  const welcome = fill(template.welcome_message, vars);

  const ops = [];
  const add = (key, app, method, opPath, body, extra = {}) => ops.push({ op_key: key, app, method, path: opPath, body, ...extra });
  const loc = ref("location.id");

  add("location.create", "locations", "POST", "/locations/", {
    name: b.name, phone: profile.phones.business_line, city: b.city, state: b.state, country: "US", timezone: b.timezone, website: b.website,
    companyId: ref("agency.companyId"), snapshotId: ref("snapshot:SLM-AIW-SNAP-001"),
  }, { token: "agency", note: "Snapshot is applied here; it is the only API path that applies a snapshot (verified in GHL OpenAPI)." });

  const customValues = { aiw_business_name: b.name, aiw_hours_text: vars.hours_text, aiw_service_area: vars["business.service_area"], aiw_owner_mobile: profile.phones.owner_mobile, aiw_profile_version: profile.profile_version, aiw_template_version: `${template.template}@${template.version}` };
  for (const [name, value] of Object.entries(customValues))
    add(`customValue.${name}`, "locations", "POST", "/locations/{locationId}/customValues", { name, value }, { path_params: { locationId: loc }, mode: "upsert_by_name", note: "The snapshot defines the key; the executor PUTs when it already exists." });

  add("kb.create", "knowledge-base", "POST", "/knowledge-bases/", { name: "AIW Business Facts", description: `Approved facts for ${b.name} (profile ${profile.profile_version})`, locationId: loc }, { mode: "upsert_by_name" });
  profile.faqs.forEach((f, i) => add(`kb.faq.${i + 1}`, "knowledge-base", "POST", "/knowledge-bases/faqs", { locationId: loc, knowledgeBaseId: ref("kb.id"), question: f.question, answer: f.answer }, { mode: "upsert_by_question", source: f.source }));

  add("voiceAgent.create", "voice-ai", "POST", "/voice-ai/agents", {
    locationId: loc, agentName: template.agent_name, businessName: b.name, welcomeMessage: welcome, agentPrompt: prompt, language: "en-US",
    patienceLevel: template.parameters.patienceLevel.default, maxCallDuration: profile.policies.max_call_seconds, sendUserIdleReminders: true,
    reminderAfterIdleTimeSeconds: template.parameters.reminderAfterIdleTimeSeconds.default, timezone: b.timezone, agentWorkingHours: workingHours(profile),
    callEndWorkflowIds: [ref("workflow:AIW-FD Post-Call")],
    sendPostCallNotificationTo: { admins: true, allUsers: false, contactAssignedUser: false, specificUsers: [], customEmails: profile.escalation.notify_emails },
  }, { mode: "upsert_by_name", note: "inboundNumber is set later by the Tier 3 routing step." });

  const act = (key, actionType, name, actionParameters) => add(`voiceAction.${key}`, "voice-ai", "POST", "/voice-ai/actions", { agentId: ref("voiceAgent.id"), locationId: loc, actionType, name, actionParameters }, { mode: "upsert_by_name" });
  act("kb", "KNOWLEDGE_BASE", "AIW-KB Business Facts", { triggerPrompt: "When the caller asks about the business, its services, hours, area or policies", knowledgeBaseId: ref("kb.id") });
  act("esc_s1", "WORKFLOW_TRIGGER", "AIW-ESC-S1 Emergency", { triggerPrompt: "When the caller describes danger, injury, fire, a gas smell or a medical emergency", triggerMessage: fixed.emergency, workflowId: ref("workflow:AIW-ESC-S1 Emergency") });
  act("consent_revoke", "WORKFLOW_TRIGGER", "AIW-CONSENT Revoke", { triggerPrompt: "When the caller asks not to be texted or contacted", triggerMessage: "Understood. We won't text you again.", workflowId: ref("workflow:AIW-CONSENT Revoke") });
  template.data_extraction.forEach((d, i) => act(`extract_${i + 1}`, "IN_CALL_DATA_EXTRACTION", `AIW-EXTRACT ${d.field_key}`, { contactFieldId: ref(`customField:${d.field_key}`), description: d.description, examples: d.examples, overwriteExistingValue: false }));
  if (transferOn) act("transfer", "CALL_TRANSFER", "AIW-ESC-S2 Transfer", { triggerPrompt: "When the matter is urgent but not dangerous and the caller wants a person", transferToType: "number", transferToValue: profile.phones.transfer_line, triggerMessage: "Let me connect you with the team now.", hearWhisperMessage: true });
  if (profile.booking?.enabled) act("booking", "APPOINTMENT_BOOKING", "AIW-BOOK Appointment", { calendarId: ref("calendar:AIW Appointments"), daysOfOfferingDates: profile.booking.days_ahead ?? 7, slotsPerDay: profile.booking.slots_per_day ?? 3, hoursBetweenSlots: profile.booking.hours_between_slots ?? 2 });

  add("routing.number", "voice-ai", "PATCH", "/voice-ai/agents/{agentId}", { inboundNumber: ref("phone:assigned") }, {
    path_params: { agentId: ref("voiceAgent.id") }, requires_authorization: "Tier 3 (live number purchase + routing)", executable_by_default: false,
    note: "The owner then sets conditional forwarding from the business line. A probe call must verify it before activation.",
  });

  return { plan_version: "1", template: `${template.template}@${template.version}`, profile_version: profile.profile_version, ops, fingerprint: createHash("sha256").update(JSON.stringify(ops)).digest("hex") };
}

/** Deterministic safety and conformance checks on a compiled plan. Returns error strings. */
export function checkPlan(plan, profile, template) {
  const errors = [];
  const keys = new Set();
  for (const op of plan.ops) {
    if (keys.has(op.op_key)) errors.push(`duplicate op_key ${op.op_key}`);
    keys.add(op.op_key);
    errors.push(...validateRequest(op.app, op.method, op.path, op.body));
  }
  const agent = plan.ops.find((o) => o.op_key === "voiceAgent.create")?.body;
  if (!agent) return [...errors, "no voice agent"];
  if (!/virtual assistant/i.test(agent.welcomeMessage)) errors.push("welcome message lacks the AI disclosure");
  if (profile.policies.recording === "on_with_disclosure" && !/recorded/i.test(agent.welcomeMessage)) errors.push("recording is on but not disclosed");
  if (!agent.agentPrompt.includes("call 911")) errors.push("prompt lacks the fixed emergency instruction");
  const approved = profile.services.map((s) => s.approved_price_statement).filter(Boolean);
  const stripped = approved.reduce((t, s) => t.split(s).join(""), agent.agentPrompt);
  if (/\$\s?\d/.test(stripped)) errors.push("prompt contains a dollar amount outside approved price statements");
  if (/\{\{(?!ref:)[^}]+\}\}/.test(JSON.stringify(plan.ops))) errors.push("unresolved template variable in plan");
  for (const o of plan.ops.filter((x) => x.body?.actionType === "CALL_TRANSFER")) if (!/^\+1\d{10}$/.test(o.body.actionParameters.transferToValue)) errors.push("transfer number not E.164");
  for (const w of template.required_snapshot_workflows) if (!JSON.stringify(plan.ops).includes(`workflow:${w}`)) errors.push(`required snapshot workflow not referenced: ${w}`);
  if (plan.ops.some((o) => o.requires_authorization && o.executable_by_default !== false)) errors.push("an authorization-gated op is executable by default");
  return errors;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [pf, tf] = process.argv.slice(2);
  if (!pf) { console.error("usage: compile-receptionist.mjs <profile.json> [template.json]"); process.exit(2); }
  const profile = JSON.parse(readFileSync(pf, "utf8"));
  const template = JSON.parse(readFileSync(tf ?? DEFAULT_TEMPLATE, "utf8"));
  const plan = compile(profile, template);
  const errors = checkPlan(plan, profile, template);
  console.log(JSON.stringify({ ...plan, checks: errors.length ? errors : "pass" }, null, 2));
  process.exit(errors.length ? 1 : 0);
}
