// POST /api/inquiry — receives the guided project inquiry and delivers it.
//
// Delivery (configure in Cloudflare Pages → Settings → Variables and secrets; nothing is hard-coded):
//   RESEND_API_KEY  secret   Resend API key, for a domain verified in Resend
//   INQUIRY_TO      text     where inquiries go (comma-separated for several)
//   INQUIRY_FROM    text     sender on the verified domain, e.g. "Sincerely Inquiries <inquiries@example.com>"
//   INQUIRIES       KV       optional binding: archive, duplicate protection and rate limiting
//   ALLOWED_ORIGINS text     optional: extra origins allowed to post (the page's own origin always is)
//
// The response is 200 only once the inquiry has been accepted for delivery: Resend has accepted the
// email (or, with no email configured, the inquiry is stored in KV). Anything else is an error the
// page shows honestly, with the visitor's answers kept. Nothing about the visitor is logged.

import {
  ARTIST_SETTINGS,
  BUDGETS,
  EMAIL_RE,
  INQUIRY_CATEGORIES,
  LIMITS,
  TIMEFRAMES,
  labelOf,
  type InquiryAnswers,
} from '../../src/data/inquiry';

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

interface Env {
  RESEND_API_KEY?: string;
  INQUIRY_TO?: string;
  INQUIRY_FROM?: string;
  INQUIRIES?: KV;
  ALLOWED_ORIGINS?: string;
  /** Test hook only: an alternative Resend-compatible endpoint (used by the local end-to-end test). */
  RESEND_API_URL?: string;
}

interface Ctx {
  request: Request;
  env: Env;
}

const MAX_BODY = 16 * 1024;
const MIN_ELAPSED_MS = 4000; // six questions cannot be answered by a person in under four seconds
const RETENTION_S = 60 * 60 * 24 * 180; // stored inquiries expire after 180 days
const RATE = { window: 60 * 60, max: 6 }; // per client address, when KV is bound
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const json = (status: number, body: Record<string, unknown>, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

const fail = (status: number, error: string, more: Record<string, unknown> = {}) => json(status, { ok: false, error, ...more });

class Invalid extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

const str = (v: unknown, field: string, { max, min = 0, required = false }: { max: number; min?: number; required?: boolean }) => {
  if (v === undefined || v === null || v === '') {
    if (required) throw new Invalid(field, 'This one is needed.');
    return '';
  }
  if (typeof v !== 'string') throw new Invalid(field, 'Unexpected value.');
  // normalise: strip control characters (keep newlines and tabs), trim
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (required && !s) throw new Invalid(field, 'This one is needed.');
  if (s.length > max) throw new Invalid(field, `Please keep this under ${max} characters.`);
  if (s && s.length < min) throw new Invalid(field, `A little more detail, please — at least ${min} characters.`);
  return s;
};

const oneOf = (v: unknown, field: string, list: readonly { id: string }[]) => {
  if (typeof v !== 'string' || !list.some((o) => o.id === v)) throw new Invalid(field, 'Please choose one of the options.');
  return v;
};

export function validate(input: Record<string, unknown>): InquiryAnswers {
  const category = oneOf(input.category, 'category', INQUIRY_CATEGORIES);
  const setting = category === 'artists' ? oneOf(input.setting, 'setting', ARTIST_SETTINGS) : undefined;
  const vision = str(input.vision, 'vision', { ...LIMITS.vision, required: true });
  const timeframe = oneOf(input.timeframe, 'timeframe', TIMEFRAMES);
  let date: string | undefined;
  if (timeframe === 'date') {
    date = str(input.date, 'date', { max: 10, required: true });
    const d = new Date(`${date}T12:00:00Z`);
    if (!DATE_RE.test(date) || Number.isNaN(d.getTime())) throw new Invalid('date', 'Please choose a date.');
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (d.getTime() < today.getTime() - 864e5) throw new Invalid('date', 'That date has already passed.');
    if (d.getTime() > today.getTime() + 864e5 * 365 * 3) throw new Invalid('date', 'Please choose a date within the next three years.');
  }
  const location = str(input.location, 'location', LIMITS.location) || undefined;
  const budget = oneOf(input.budget, 'budget', BUDGETS);
  const name = str(input.name, 'name', { ...LIMITS.name, required: true });
  const email = str(input.email, 'email', { ...LIMITS.email, required: true }).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Invalid('email', 'That email address doesn’t look right.');
  const reach = str(input.reach, 'reach', LIMITS.reach) || undefined;
  return { category, setting, vision, timeframe, date, location, budget, name, email, reach };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const prettyDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** The answers as labelled rows, in the order they were asked. */
export function rows(a: InquiryAnswers): [string, string][] {
  const out: [string, string][] = [['Project', labelOf(INQUIRY_CATEGORIES, a.category)]];
  if (a.setting) out.push(['Setting', labelOf(ARTIST_SETTINGS, a.setting)]);
  out.push(['Vision', a.vision]);
  out.push(['When', a.date ? prettyDate(a.date) : labelOf(TIMEFRAMES, a.timeframe)]);
  out.push(['Where', a.location || 'Not decided yet']);
  out.push(['Investment', labelOf(BUDGETS, a.budget)]);
  out.push(['Name', a.name]);
  out.push(['Email', a.email]);
  if (a.reach) out.push(['Also reachable at', a.reach]);
  return out;
}

function email(a: InquiryAnswers, id: string) {
  const r = rows(a);
  const subject = `New inquiry — ${labelOf(INQUIRY_CATEGORIES, a.category)} · ${a.name}`.slice(0, 160);
  const text = [
    `A new project inquiry from the website.`,
    '',
    ...r.map(([k, v]) => `${k}:\n${v}\n`),
    `Reply to this email to answer ${a.name} directly.`,
    `Reference: ${id}`,
  ].join('\n');
  const html = `<!doctype html><html><body style="margin:0;padding:32px;background:#f4f0e8;color:#141210;font:15px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" style="max-width:620px;margin:0 auto;background:#fff;border-collapse:collapse">
<tr><td style="padding:28px 32px 8px;font:italic 26px/1.2 Georgia,serif">A new project inquiry</td></tr>
${r
  .map(
    ([k, v]) => `<tr><td style="padding:14px 32px;border-top:1px solid #ece6db">
<div style="font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#7a7268">${esc(k)}</div>
<div style="white-space:pre-wrap">${esc(v)}</div></td></tr>`,
  )
  .join('\n')}
<tr><td style="padding:20px 32px 28px;border-top:1px solid #ece6db;font-size:13px;color:#7a7268">Reply to this email to answer ${esc(a.name)} directly. Reference ${esc(id)}.</td></tr>
</table></body></html>`;
  return { subject, text, html };
}

async function sendEmail(env: Env, a: InquiryAnswers, id: string): Promise<'sent' | 'retry' | 'error'> {
  const to = env.INQUIRY_TO!.split(',').map((s) => s.trim()).filter(Boolean);
  const { subject, text, html } = email(a, id);
  try {
    const res = await fetch(env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
        // Resend keeps the key for 24 h: a retried submission can never send a second email.
        'idempotency-key': `inquiry-${id}`,
      },
      body: JSON.stringify({ from: env.INQUIRY_FROM, to, reply_to: a.email, subject, text, html, tags: [{ name: 'source', value: 'website-inquiry' }] }),
    });
    if (res.ok) return 'sent';
    // 409: the same key is still in flight; 429/5xx: transient. Everything else is configuration.
    console.error(`inquiry: email provider answered ${res.status}`);
    return res.status === 409 || res.status === 429 || res.status >= 500 ? 'retry' : 'error';
  } catch {
    console.error('inquiry: email provider unreachable');
    return 'retry';
  }
}

async function clientKey(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${day}:${ip}`));
  return [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function originAllowed(request: Request, env: Env) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const own = new URL(request.url).origin;
  const extra = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origin !== own && !extra.includes(origin)) return false;
  const site = request.headers.get('sec-fetch-site');
  return !site || site === 'same-origin' || extra.includes(origin);
}

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  if (!originAllowed(request, env)) return fail(403, 'forbidden');
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return fail(415, 'unsupported');
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY) return fail(413, 'too_large');

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, 'too_large');
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch {
    return fail(400, 'invalid', { field: null, message: 'The inquiry could not be read.' });
  }

  const id = typeof body.id === 'string' && UUID_RE.test(body.id) ? body.id.toLowerCase() : null;
  if (!id) return fail(400, 'invalid', { field: null, message: 'The inquiry could not be read.' });

  // Spam: a hidden field people never see, and a completion time no person can reach.
  // Bots get a quiet 200 and nothing is delivered; people never trigger either check.
  const elapsed = Number(body.elapsed);
  if ((typeof body.website === 'string' && body.website.trim() !== '') || !Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) {
    return json(200, { ok: true, id });
  }

  let answers: InquiryAnswers;
  try {
    answers = validate((body.answers ?? {}) as Record<string, unknown>);
  } catch (e) {
    if (e instanceof Invalid) return fail(400, 'invalid', { field: e.field, message: e.message });
    throw e;
  }

  const emailReady = Boolean(env.RESEND_API_KEY && env.INQUIRY_TO && env.INQUIRY_FROM);
  const kv = env.INQUIRIES;
  if (!emailReady && !kv) return fail(503, 'not_configured');

  // Duplicate protection: the page sends one id per set of answers and reuses it on retry.
  const key = `inquiry:${id}`;
  if (kv) {
    const prior = await kv.get(key);
    if (prior) {
      const rec = JSON.parse(prior) as { emailed: boolean };
      if (rec.emailed || !emailReady) return json(200, { ok: true, id, duplicate: true });
    } else {
      const rk = `rate:${await clientKey(request)}`;
      const count = Number((await kv.get(rk)) ?? 0);
      if (count >= RATE.max) return fail(429, 'rate_limited');
      await kv.put(rk, String(count + 1), { expirationTtl: RATE.window });
    }
  }

  let emailed = false;
  let emailState: 'sent' | 'retry' | 'error' | 'off' = 'off';
  if (emailReady) {
    emailState = await sendEmail(env, answers, id);
    emailed = emailState === 'sent';
  }

  let stored = false;
  if (kv) {
    try {
      await kv.put(key, JSON.stringify({ receivedAt: new Date().toISOString(), emailed, answers }), { expirationTtl: RETENTION_S });
      stored = true;
    } catch {
      console.error('inquiry: archive write failed');
    }
  }

  // With email configured, the email is the delivery: the archive alone never counts as accepted.
  if (emailReady ? emailed : stored) return json(200, { ok: true, id });
  return fail(emailState === 'error' ? 500 : 502, 'delivery_failed');
};

export const onRequest = async ({ request }: Ctx): Promise<Response> =>
  request.method === 'OPTIONS'
    ? new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS' } })
    : fail(405, 'method_not_allowed');
