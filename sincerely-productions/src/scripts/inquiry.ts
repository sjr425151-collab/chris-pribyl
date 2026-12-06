// The guided project inquiry: one question at a time, answers kept, honest submission.
import { ARTIST_SETTINGS, BUDGETS, EMAIL_RE, INQUIRY_CATEGORIES, LIMITS, TIMEFRAMES, labelOf } from '../data/inquiry';

type Answers = Record<string, string>;
type StepId = 'category' | 'setting' | 'vision' | 'timeframe' | 'location' | 'budget' | 'contact' | 'done';

const STORE = 'sp-inquiry';
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function initInquiry() {
  const found = document.querySelector<HTMLDialogElement>('[data-inquiry]');
  if (!found) return;
  const dialog: HTMLDialogElement = found;
  const q = <T extends Element = HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string) => [...dialog.querySelectorAll<T>(s)];

  const form = q<HTMLFormElement>('[data-inq-form]');
  const stage = q('[data-inq-stage]');
  const nav = q('[data-inq-nav]');
  const back = q<HTMLButtonElement>('[data-inq-back]');
  const next = q<HTMLButtonElement>('[data-inq-next]');
  const nextLabel = q('[data-inq-next-label]');
  const count = q('[data-inq-count]');
  const progress = q('[data-inq-progress]');
  const marks = qa('[data-mark]');
  const CHAPTER: Record<StepId, number> = { category: 0, setting: 0, vision: 1, timeframe: 2, location: 3, budget: 4, contact: 5, done: 6 };
  const status = q('[data-inq-status]');
  const notice = q('[data-inq-notice]');
  const noticeMsg = q('[data-inq-notice-msg]');
  const fallback = q('[data-inq-fallback]');
  const dateField = q('[data-date-field]');
  const media = qa<HTMLImageElement>('.inq__media img');
  const steps = new Map(qa('[data-step]').map((s) => [s.dataset.step as StepId, s]));
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;

  // ——— state (kept in sessionStorage, so a closed tab or an accidental close loses nothing) ———
  let answers: Answers = {};
  let current: StepId = 'category';
  let attempt: { id: string; sig: string } | null = null;
  let openedAt = 0;
  let sending = false;
  let opener: HTMLElement | null = null;

  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? 'null');
    if (saved && typeof saved === 'object') {
      answers = saved.answers ?? {};
      current = saved.current ?? 'category';
      attempt = saved.attempt ?? null;
    }
  } catch {}
  const persist = () => {
    try {
      if (current === 'done') sessionStorage.removeItem(STORE);
      else sessionStorage.setItem(STORE, JSON.stringify({ answers, current, attempt }));
    } catch {}
  };

  const sequence = (): StepId[] => [
    'category',
    ...(answers.category === 'artists' ? (['setting'] as StepId[]) : []),
    'vision',
    'timeframe',
    'location',
    'budget',
    'contact',
  ];
  const isChoiceStep = (s: StepId) => ['category', 'setting', 'timeframe', 'budget'].includes(s);

  // restore text fields and pressed choices
  const restore = () => {
    for (const name of ['vision', 'date', 'location', 'name', 'email', 'reach']) {
      const el = field(name);
      if (el) el.value = answers[name] ?? '';
    }
    qa<HTMLButtonElement>('.choice').forEach((b) => b.setAttribute('aria-pressed', String(answers[b.dataset.name!] === b.dataset.value)));
    dateField.hidden = answers.timeframe !== 'date';
    showMedia(answers.category);
  };

  function showMedia(category?: string) {
    const target = media.find((m) => m.dataset.for === category) ?? media.find((m) => m.dataset.for === 'default');
    media.forEach((m) => m.classList.toggle('is-active', m === target));
  }

  // ——— validation ———
  const setError = (name: string, message: string) => {
    const el = field(name);
    const err = dialog.querySelector<HTMLElement>(`[data-err-for="${name}"]`);
    if (err) err.textContent = message;
    el?.setAttribute('aria-invalid', message ? 'true' : 'false');
  };
  const clearErrors = () => qa('[data-err-for]').forEach((e) => setError(e.dataset.errFor!, ''));

  function check(step: StepId): { name: string; message: string } | null {
    const v = (name: string) => (answers[name] ?? '').trim();
    switch (step) {
      case 'category':
      case 'setting':
      case 'budget':
        return v(step) ? null : { name: step, message: 'Choose one to continue.' };
      case 'vision':
        if (!v('vision')) return { name: 'vision', message: 'Tell me a little about the project.' };
        if (v('vision').length < LIMITS.vision.min) return { name: 'vision', message: 'A little more detail, please — a sentence or two.' };
        return null;
      case 'timeframe': {
        if (!v('timeframe')) return { name: 'timeframe', message: 'Choose one to continue.' };
        if (v('timeframe') !== 'date') return null;
        if (!v('date')) return { name: 'date', message: 'Choose the date, or pick another option.' };
        const d = new Date(`${v('date')}T12:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (Number.isNaN(d.getTime())) return { name: 'date', message: 'Please choose a date.' };
        if (d < today) return { name: 'date', message: 'That date has already passed.' };
        return null;
      }
      case 'contact':
        if (!v('name')) return { name: 'name', message: 'Your name, please.' };
        if (!v('email')) return { name: 'email', message: 'Your email, so I can reply.' };
        if (!EMAIL_RE.test(v('email'))) return { name: 'email', message: 'That email address doesn’t look right.' };
        return null;
      default:
        return null;
    }
  }

  // ——— navigation ———
  const pad = (n: number) => String(n).padStart(2, '0');

  function updateChrome() {
    const seq = sequence();
    const i = seq.indexOf(current);
    const total = seq.length;
    const done = current === 'done';
    const position = done ? total : i + 1;
    count.textContent = done ? 'Sent' : `${pad(position)} / ${pad(total)}`;
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', String(done ? total : i));
    progress.setAttribute('aria-valuetext', done ? 'Inquiry sent' : `Question ${position} of ${total}`);
    nav.hidden = done;
    back.hidden = i <= 0;

    const answered = Boolean(answers[current]);
    const choice = isChoiceStep(current);
    // On choice steps a choice moves on by itself; Continue only appears once there is an answer to keep.
    next.hidden = choice && !answered;
    nextLabel.textContent =
      current === 'contact' ? 'Send inquiry' : current === 'location' && !(answers.location ?? '').trim() ? 'Skip' : 'Continue';
    // chapters, in the site's numbering: done ones stay lit, the current one is underlined
    const ch = CHAPTER[current];
    marks.forEach((m, n) => {
      m.classList.toggle('is-done', n < ch);
      m.classList.toggle('is-current', n === ch);
    });
    // nothing to show (a choice not yet made, nothing to go back to): no empty bar
    nav.classList.toggle('is-empty', back.hidden && next.hidden);
  }

  // A question arrives like a line of type being set: the statement rises out of its own baseline,
  // then the ask and the answers follow, quietly.
  function animateIn(el: HTMLElement, dir: 1 | -1) {
    if (reduce()) return;
    const y = 22 * dir;
    const heading = el.querySelector('.inq__q');
    heading?.animate(
      [
        { clipPath: 'inset(0 0 100% 0)', transform: `translateY(${0.4 * Math.sign(dir)}em)` },
        { clipPath: 'inset(0 0 -20% 0)', transform: 'none' },
      ],
      { duration: 1000, easing: EASE, fill: 'backwards' },
    );
    const rest = [...el.querySelectorAll('.inq__chapter, .inq__ask, .choice, .field, .fields, .summary, .inq__privacy, .inq__done-copy, .inq__signoff, .inq__sig, .cta')];
    rest.forEach((c, k) =>
      c.animate([{ opacity: 0, transform: `translateY(${y * 0.6}px)` }, { opacity: 1, transform: 'none' }], {
        duration: 800,
        delay: (c.classList.contains('inq__chapter') ? 0 : 220) + k * 45,
        easing: EASE,
        fill: 'backwards',
      }),
    );
  }


  async function go(to: StepId, { focus = true }: { focus?: boolean } = {}) {
    const from = steps.get(current)!;
    const target = steps.get(to)!;
    const seq = sequence();
    const dir: 1 | -1 = to === 'done' || seq.indexOf(to) >= seq.indexOf(current) ? 1 : -1;
    clearErrors();
    if (from !== target && !from.hidden && !reduce()) {
      await from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-18 * dir}px)` }], {
        duration: 260,
        easing: 'cubic-bezier(0.55, 0, 1, 0.45)',
      }).finished.catch(() => {});
    }
    from.hidden = true;
    target.hidden = false;
    current = to;
    persist();
    updateChrome();
    if (to === 'contact') renderSummary();
    stage.scrollTop = 0;
    animateIn(target, dir);
    if (focus) target.querySelector<HTMLElement>('.inq__q')?.focus({ preventScroll: true });
  }

  function advance() {
    if (sending) return;
    const problem = check(current);
    if (problem) {
      showProblem(problem.name, problem.message);
      return;
    }
    if (current === 'contact') return void submit();
    const seq = sequence();
    go(seq[seq.indexOf(current) + 1]);
  }

  function showProblem(name: string, message: string) {
    const el = field(name);
    setError(name, message);
    if (el) el.focus();
    else {
      status.textContent = message;
      steps.get(current)!.querySelector<HTMLElement>('.choice')?.focus();
    }
  }


  // ——— choices: select, then move on after a beat so the choice is seen ———
  let advanceTimer: number | undefined;
  stage.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.choice');
    if (!btn || sending) return;
    const name = btn.dataset.name!;
    const value = btn.dataset.value!;
    if (name === 'category' && answers.category !== value) {
      if (value !== 'artists') delete answers.setting;
      showMedia(value);
    }
    answers[name] = value;
    btn.parentElement!.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    status.textContent = `${btn.querySelector('.choice__label')!.textContent} selected.`;
    if (name === 'timeframe') {
      dateField.hidden = value !== 'date';
      if (value === 'date') {
        persist();
        updateChrome();
        field('date')?.focus();
        return;
      }
      delete answers.date;
      const d = field('date');
      if (d) d.value = '';
    }
    persist();
    updateChrome();
    window.clearTimeout(advanceTimer);
    advanceTimer = window.setTimeout(advance, reduce() ? 120 : 380);
  });

  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.name || el.name === 'website') return;
    answers[el.name] = el.value;
    if (el.getAttribute('aria-invalid') === 'true') setError(el.name, '');
    persist();
    if (el.name === 'location') updateChrome();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    advance();
  });

  form.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (t.tagName === 'TEXTAREA' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      advance();
      return;
    }
    const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA';
    if (!typing && /^[1-9]$/.test(e.key) && isChoiceStep(current)) {
      const choice = steps.get(current)!.querySelectorAll<HTMLButtonElement>('.choice')[Number(e.key) - 1];
      if (choice) {
        e.preventDefault();
        choice.focus();
        choice.click();
      }
    }
  });

  back.addEventListener('click', () => {
    window.clearTimeout(advanceTimer);
    const seq = sequence();
    const i = seq.indexOf(current);
    if (i > 0) go(seq[i - 1]);
  });

  // ——— summary on the last step (each answer can be revisited) ———
  function renderSummary() {
    const list = q('[data-inq-summary-list]');
    const rows: [StepId, string, string][] = [['category', 'Project', labelOf(INQUIRY_CATEGORIES, answers.category)]];
    if (answers.category === 'artists') rows.push(['setting', 'Setting', labelOf(ARTIST_SETTINGS, answers.setting)]);
    rows.push(['vision', 'Vision', answers.vision ?? '']);
    rows.push([
      'timeframe',
      'When',
      answers.timeframe === 'date' && answers.date
        ? new Date(`${answers.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
        : labelOf(TIMEFRAMES, answers.timeframe),
    ]);
    rows.push(['location', 'Where', answers.location?.trim() || 'Not decided yet']);
    rows.push(['budget', 'Investment', labelOf(BUDGETS, answers.budget)]);
    list.replaceChildren(
      ...rows.flatMap(([step, k, v]) => {
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        const span = document.createElement('span');
        span.textContent = v;
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'summary__edit';
        edit.textContent = 'Edit';
        edit.setAttribute('aria-label', `Edit ${k.toLowerCase()}`);
        edit.addEventListener('click', () => go(step));
        dd.append(span, edit);
        return [dt, dd];
      }),
    );
  }

  const plainText = () => {
    const lines = [
      `Project: ${labelOf(INQUIRY_CATEGORIES, answers.category)}${answers.setting && answers.category === 'artists' ? ` — ${labelOf(ARTIST_SETTINGS, answers.setting)}` : ''}`,
      `Vision: ${answers.vision ?? ''}`,
      `When: ${answers.timeframe === 'date' ? answers.date : labelOf(TIMEFRAMES, answers.timeframe)}`,
      `Where: ${answers.location?.trim() || 'Not decided yet'}`,
      `Investment: ${labelOf(BUDGETS, answers.budget)}`,
      `Name: ${answers.name ?? ''}`,
      `Email: ${answers.email ?? ''}`,
    ];
    if (answers.reach) lines.push(`Also reachable at: ${answers.reach}`);
    return lines.join('\n');
  };

  // ——— submission: success is shown only when the server says the inquiry was accepted ———
  function payloadAnswers() {
    const a = answers;
    return {
      category: a.category,
      setting: a.category === 'artists' ? a.setting : undefined,
      vision: a.vision?.trim(),
      timeframe: a.timeframe,
      date: a.timeframe === 'date' ? a.date : undefined,
      location: a.location?.trim() || undefined,
      budget: a.budget,
      name: a.name?.trim(),
      email: a.email?.trim(),
      reach: a.reach?.trim() || undefined,
    };
  }

  const uuid = () =>
    crypto.randomUUID?.() ??
    '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
      (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16),
    );

  function showNotice(message: string, offerFallback: boolean) {
    noticeMsg.textContent = message;
    fallback.hidden = !offerFallback;
    notice.hidden = false;
  }

  function setSending(on: boolean) {
    sending = on;
    next.disabled = on;
    back.disabled = on;
    next.setAttribute('aria-busy', String(on));
    nextLabel.textContent = on ? 'Sending…' : 'Send inquiry';
    form.querySelectorAll<HTMLInputElement>('input, textarea').forEach((el) => (el.readOnly = on));
  }

  async function submit() {
    if (sending) return;
    const body = payloadAnswers();
    const sig = JSON.stringify(body);
    // One id per set of answers: a retry of the same inquiry can never be delivered twice.
    if (!attempt || attempt.sig !== sig) attempt = { id: uuid(), sig };
    persist();
    notice.hidden = true;
    setSending(true);
    status.textContent = 'Sending your inquiry…';

    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 20000);
    let res: Response | null = null;
    let data: { ok?: boolean; error?: string; field?: string | null; message?: string } = {};
    try {
      res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          id: attempt.id,
          elapsed: Math.round(performance.now() - openedAt),
          website: (field('website') as HTMLInputElement | null)?.value ?? '',
          answers: body,
        }),
        signal: ctrl.signal,
        credentials: 'same-origin',
      });
      data = await res.json().catch(() => ({}));
    } catch {
      res = null;
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }

    if (res?.ok && data.ok) {
      const first = (answers.name ?? '').trim().split(/\s+/)[0];
      q('[data-inq-thanks]').innerHTML = '';
      q('[data-inq-thanks]').append(document.createTextNode('Thank you, '), Object.assign(document.createElement('em'), { textContent: `${first}.` }));
      answers = {};
      attempt = null;
      try {
        sessionStorage.removeItem(STORE);
      } catch {}
      status.textContent = 'Your inquiry has been received.';
      await go('done');
      form.reset();
      restore();
      return;
    }

    status.textContent = '';
    if (!res) {
      showNotice('The connection dropped before your inquiry arrived, so it hasn’t been sent yet. Your answers are kept — please try again.', false);
    } else if (res.status === 400 && data.field) {
      const step = (['category', 'setting', 'vision', 'timeframe', 'location', 'budget'] as StepId[]).find(
        (s) => s === data.field || (s === 'timeframe' && data.field === 'date'),
      );
      if (step) {
        await go(step);
        showProblem(data.field, data.message ?? 'Please check this answer.');
      } else showProblem(data.field, data.message ?? 'Please check this answer.');
      return;
    } else if (res.status === 429) {
      showNotice('Several inquiries have just been sent from this connection. Please wait a little and try again, or reach out directly.', true);
    } else if (res.status === 503 && data.error === 'not_configured') {
      showNotice('Online inquiries aren’t switched on yet, so this one hasn’t been sent. Your answers are kept here — copy them and send them through the contact page or Instagram.', true);
    } else {
      showNotice('Something went wrong on our side and your inquiry hasn’t been sent. Your answers are kept — please try again in a moment, or reach out directly.', true);
    }
    notice.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
    notice.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true });
    next.scrollIntoView?.({ block: 'nearest' });
  }

  q('[data-inq-copy]').addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const text = plainText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      dialog.append(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.textContent = 'Copied';
    status.textContent = 'Your inquiry is copied.';
    window.setTimeout(() => (btn.textContent = 'Copy my inquiry'), 2400);
  });

  // ——— open / close ———
  function open(trigger?: HTMLElement | null) {
    if (dialog.open) return;
    opener = trigger ?? (document.activeElement as HTMLElement | null);
    if (current === 'done') current = 'category';
    restore();
    steps.forEach((s, id) => (s.hidden = id !== current));
    notice.hidden = true;
    updateChrome();
    if (!openedAt) openedAt = performance.now();
    document.documentElement.classList.add('has-modal');
    document.dispatchEvent(new CustomEvent('sp:modal', { detail: true }));
    // the dialog would otherwise focus its first control (Close) on opening; begin at the question
    qa('.inq__q[autofocus]').forEach((h) => h.removeAttribute('autofocus'));
    steps.get(current)!.querySelector('.inq__q')?.setAttribute('autofocus', '');
    dialog.showModal();
    animateIn(steps.get(current)!, 1);
    steps.get(current)!.querySelector<HTMLElement>('.inq__q')?.focus({ preventScroll: true });
    if (location.hash !== '#inquire') history.replaceState(null, '', '#inquire');
  }

  let closing = false;
  async function close() {
    if (!dialog.open || closing || sending) return;
    closing = true;
    if (!reduce()) {
      await dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in' }).finished.catch(() => {});
    }
    dialog.close();
    closing = false;
  }

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-modal');
    document.dispatchEvent(new CustomEvent('sp:modal', { detail: false }));
    if (location.hash === '#inquire') history.replaceState(null, '', location.pathname + location.search);
    if (current === 'done') {
      current = 'category';
      openedAt = 0;
    }
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  qa('[data-inq-close]').forEach((b) => b.addEventListener('click', close));

  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement).closest<HTMLElement>('[data-inquire]');
    if (!trigger || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(trigger);
  });
  const fromHash = () => location.hash === '#inquire' && open();
  window.addEventListener('hashchange', fromHash);
  fromHash();
}
