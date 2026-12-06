// POST /api/inquiry — receives the guided project inquiry and hands it to the Spotlight Lead Gateway,
// which stores it durably and delivers the notification email (with retries) to the studio.
//
// The page talks only to this same-origin function. The gateway credential lives here, on the server,
// and never reaches the browser. Configure in Cloudflare Pages → Settings → Variables and secrets:
//   LEAD_GATEWAY_URL     text     https://<project>.supabase.co/functions/v1/lead-gateway/v1/leads
//   LEAD_GATEWAY_SECRET  secret   this site's gateway credential (lgs_…), issued by Spotlight
//   ALLOWED_ORIGINS      text     optional: extra origins allowed to post (the page's own origin always is)
//
// Until both gateway values are set the endpoint answers 503 not_configured and the page says so honestly.
// The response is 200 only once the gateway has stored the inquiry; the gateway then delivers the email
// and retries it until the provider accepts it. Nothing about the visitor is logged.

import {
  ARTIST_SETTINGS,
  BUDGETS,
  EMAIL_RE,
  INQUIRY_CATEGORIES,
  LIMITS,
  TIMEFRAMES,
  type InquiryAnswers,
} from '../../src/data/inquiry';

interface Env {
  LEAD_GATEWAY_URL?: string;
  LEAD_GATEWAY_SECRET?: string;
  ALLOWED_ORIGINS?: string;
}

interface Ctx {
  request: Request;
  env: Env;
}

const MAX_BODY = 16 * 1024;
const MIN_ELAPSED_MS = 4000; // six questions cannot be answered by a person in under four seconds
const GATEWAY_TIMEOUT_MS = 15000; // the page gives up at 20 s
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const json = (status: number, body: Record<string, unknown>, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

const fail = (status: number, error: string, more: Record<string, unknown> = {}, extra: Record<string, string> = {}) =>
  json(status, { ok: false, error, ...more }, extra);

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
  // Bots get a quiet 200 and nothing is passed on; people never trigger either check.
  const elapsed = Number(body.elapsed);
  if ((typeof body.website === 'string' && body.website.trim() !== '') || !Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) {
    return json(200, { ok: true, id });
  }

  // Immediate field errors in the site's own words. The gateway validates again, server-side.
  let answers: InquiryAnswers;
  try {
    answers = validate((body.answers ?? {}) as Record<string, unknown>);
  } catch (e) {
    if (e instanceof Invalid) return fail(400, 'invalid', { field: e.field, message: e.message });
    throw e;
  }

  if (!env.LEAD_GATEWAY_URL || !env.LEAD_GATEWAY_SECRET) return fail(503, 'not_configured');

  let res: Response;
  try {
    res = await fetch(env.LEAD_GATEWAY_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.LEAD_GATEWAY_SECRET}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        submission_id: id, // one id per set of answers, reused on retry: never stored or sent twice
        fields: answers,
        meta: {
          origin: request.headers.get('origin'),
          visitor_ip: request.headers.get('cf-connecting-ip') ?? undefined,
          user_agent: request.headers.get('user-agent') ?? undefined,
          elapsed_ms: Math.round(elapsed),
          honeypot: '',
        },
      }),
      signal: AbortSignal.timeout(GATEWAY_TIMEOUT_MS),
    });
  } catch {
    console.error('inquiry: lead gateway unreachable');
    return fail(502, 'delivery_failed');
  }

  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; field?: string | null; message?: string; retry_after?: number };
  if (res.ok && data.ok) return json(200, { ok: true, id });
  if (res.status === 400 && data.field) return fail(400, 'invalid', { field: data.field, message: data.message ?? 'Please check this answer.' });
  if (res.status === 429) return fail(429, 'rate_limited', {}, { 'retry-after': String(data.retry_after ?? res.headers.get('retry-after') ?? 3600) });
  console.error(`inquiry: lead gateway answered ${res.status}`);
  return fail(res.status >= 500 ? 502 : 500, 'delivery_failed');
};

export const onRequest = async ({ request }: Ctx): Promise<Response> =>
  request.method === 'OPTIONS'
    ? new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS' } })
    : fail(405, 'method_not_allowed');
