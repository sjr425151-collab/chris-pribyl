import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { initInquiry } from './inquiry';

gsap.registerPlugin(ScrollTrigger, Flip);

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let lenis: Lenis | null = null;

/* ——————————————————— Smooth scrolling (Lenis, driven by GSAP's ticker) ——————————————————— */

function startSmoothScroll() {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: 0 } });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/* ——————————————————— Scroll-based layout switches (after Codrops' ScrollBasedLayoutAnimations, MIT) ———————————————————
   Each composition has two CSS layouts: the default, and `.gallery--switch`.
   GSAP Flip records both and ScrollTrigger scrubs between them while the scene is pinned.
   `mode: 'from'` keeps the DOM in the switched layout (used when that layout is the larger one,
   so the photograph is never rendered from a smaller box and stays sharp at its biggest). */

interface SceneOptions {
  mode: 'to' | 'from';
  end: string;
  scale?: boolean;
  stagger?: number;
  ease?: string;
  props?: string;
  caption?: { at: number; from: gsap.TweenVars };
}

function layoutScene(wrap: HTMLElement, o: SceneOptions) {
  const gallery = $('.gallery', wrap)!;
  const items = $$('.gallery__item', gallery);
  const caption = $('[data-caption]', wrap);
  const props = o.props ?? '';

  let state: Flip.FlipState;
  if (o.mode === 'to') {
    gallery.classList.add('gallery--switch');
    state = Flip.getState(items, { props });
    gallery.classList.remove('gallery--switch');
  } else {
    state = Flip.getState(items, { props });
    gallery.classList.add('gallery--switch');
  }

  const vars = {
    duration: 1,
    ease: o.ease ?? 'power1.inOut',
    scale: o.scale ?? true,
    simple: true,
    stagger: o.stagger ?? 0,
    absolute: false,
  };
  const tl = gsap.timeline({
    scrollTrigger: { trigger: wrap, start: 'center center', end: o.end, pin: true, scrub: true },
  });
  tl.add(o.mode === 'to' ? Flip.to(state, vars) : Flip.from(state, vars), 0);
  if (caption && o.caption) {
    tl.fromTo(caption, { autoAlpha: 0, ...o.caption.from }, { autoAlpha: 1, x: 0, y: 0, duration: 0.35, ease: 'power2.out' }, o.caption.at);
  }
  // a quiet hold at the end, so the final composition can be looked at
  tl.to({}, { duration: 0.3 });

  return () => gallery.classList.remove('gallery--switch');
}

function buildScenes() {
  const cleanups: (() => void)[] = [];
  const grid = $('[data-scene="grid"]');
  const row = $('[data-scene="row"]');
  const one = $('[data-scene="one"]');

  if (grid) {
    // Center item's darkening is part of the switched layout (filter on img); animate it explicitly.
    const centerImg = $('.is-center img', grid);
    cleanups.push(
      layoutScene(grid, {
        mode: 'from',
        end: '+=260%',
        ease: 'power2.inOut',
        caption: { at: 0.78, from: { y: 40 } },
      }),
    );
    if (centerImg) gsap.fromTo(centerImg, { filter: 'brightness(1)' }, {
      filter: 'brightness(0.62)', ease: 'none',
      scrollTrigger: { trigger: grid, start: 'top top', end: '+=180%', scrub: true },
    });
  }
  if (row) {
    cleanups.push(
      layoutScene(row, {
        mode: 'to',
        end: '+=240%',
        stagger: 0.04,
        ease: 'power2.inOut',
        caption: { at: 0.85, from: { y: 30 } },
      }),
    );
  }
  if (one) {
    cleanups.push(
      layoutScene(one, {
        mode: 'to',
        end: '+=200%',
        scale: false,
        ease: 'power2.inOut',
        caption: { at: 0.8, from: { x: -30 } },
      }),
    );
  }
  const dim = $('[data-dim]');
  if (dim) cleanups.push(buildSignature(dim));
  return () => cleanups.forEach((c) => c());
}

/* ——————————————————— Signature: the artist steps out of the frame ———————————————————
   Wall, type and artist are separate layers moving at different rates. The artist starts clipped
   to the frame window (indistinguishable from the photograph), then the clip opens so hands and
   hair break out while the motto passes between him and the wall. Lights down on the invitation. */

function buildSignature(dim: HTMLElement) {
  dim.classList.add('is-live');
  const canvas = $('[data-dim-canvas]', dim)!;
  const back = $('[data-dim-back]', dim)!;
  const front = $('[data-dim-front]', dim)!;
  const cutout = $('[data-dim-cutout]', dim)!;
  const [line1, line2] = $$('[data-dim-line]', dim);
  const meta = $('[data-dim-meta]', dim)!;
  const close = $$('[data-dim-close] > *', dim);
  const narrow = window.innerWidth < 700;
  const window0 = narrow ? 'inset(24% 12% 0% 12%)' : 'inset(25% 13% 0% 13%)';

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: dim, start: 'top top', end: '+=340%', pin: true, scrub: 0.6 },
    })
    // the lights come up on the studio
    .fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'power1.inOut' }, 0.02)
    // the wall recedes, the artist comes forward and out of the frame
    .fromTo(back, { scale: 1.03, yPercent: 0 }, { scale: 0.95, yPercent: 1.5, duration: 0.7 }, 0.08)
    .fromTo(front, { scale: 1, yPercent: 0 }, { scale: narrow ? 1.06 : 1.09, yPercent: -2, duration: 0.62, ease: 'power1.inOut' }, 0.14)
    .fromTo(cutout, { clipPath: window0 }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.34, ease: 'power2.inOut' }, 0.16)
    // the motto passes behind him, the two lines at different speeds
    .fromTo([line1, line2], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.14)
    .fromTo(line1, { xPercent: 34 }, { xPercent: -40, duration: 0.7 }, 0.12)
    .fromTo(line2, { xPercent: -46 }, { xPercent: 22, duration: 0.7 }, 0.12)
    // lights down: the invitation remains
    .to([line1, line2, meta], { autoAlpha: 0, duration: 0.08 }, 0.78)
    .to(canvas, { autoAlpha: 0, duration: 0.12, ease: 'power1.inOut' }, 0.8)
    .to(back, { autoAlpha: 0, duration: 0.1 }, 0.8)
    .to(front, { autoAlpha: 0, duration: 0.14 }, 0.8)
    .fromTo(close, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.03, ease: 'power2.out' }, 0.87)
    .to({}, { duration: 0.06 });

  return () => dim.classList.remove('is-live');
}

/* ——————————————————— Cinematic opening ——————————————————— */

function buildHero() {
  const hero = $('#top');
  if (!hero) return;
  const frame = $('[data-hero-frame]', hero)!;
  const img = $('[data-hero-img]', hero)!;
  const content = $('[data-hero-content]', hero)!;
  const meta = $$('[data-hero-meta]', hero);
  const narrow = window.innerWidth < 700;

  gsap
    .timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: true } })
    .fromTo(frame, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: narrow ? 'inset(16% 7% 16% 7%)' : 'inset(13% 24% 13% 24%)', ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo(content, { yPercent: 0, autoAlpha: 1 }, { yPercent: -18, autoAlpha: 0, ease: 'power1.in', duration: 0.55, immediateRender: false }, 0)
    .fromTo(meta, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, immediateRender: false }, 0)
    .to(frame, { autoAlpha: 0.35, duration: 0.25, ease: 'none' }, 0.85);
}

/* ——————————————————— Typographic + photographic reveals ——————————————————— */

function buildReveals() {
  const statement = $('[data-statement]');
  if (statement) {
    gsap.fromTo($$('.w', statement), { opacity: 0.4 }, {
      opacity: 1, stagger: 0.25, ease: 'none',
      scrollTrigger: { trigger: statement, start: 'top 85%', end: 'bottom 45%', scrub: true },
    });
  }

  $$('[data-reveal]').forEach((fig) => {
    gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
      scrollTrigger: { trigger: fig, start: 'top 92%', end: 'top 35%', scrub: true },
    });
  });

  $$('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax ?? '0.1') * 100;
    gsap.fromTo(el, { yPercent: -amount / 2 }, {
      yPercent: amount / 2, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  const contact = $('[data-contact-media]');
  if (contact) {
    gsap.fromTo($('img', contact), { scale: 1.18 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: contact.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true },
    });
  }

  $$('.interlude').forEach((el) => {
    gsap.from(el.children, {
      y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
    });
  });
}

/* ——————————————————— Motion lifecycle ——————————————————— */

function initMotion() {
  const stopScroll = startSmoothScroll();
  // Remember the authored inline styles; reverting a Flip leaves end states behind.
  const animated = $$('.gallery__item, [data-caption]');
  const styles = animated.map((el) => el.getAttribute('style'));
  const resetStyles = () =>
    animated.forEach((el, i) => (styles[i] === null ? el.removeAttribute('style') : el.setAttribute('style', styles[i]!)));

  let teardownScenes: () => void = () => {};
  const build = () =>
    gsap.context(() => {
      buildHero();
      teardownScenes = buildScenes();
      buildReveals();
    });
  let ctx = build();

  // Flip measures in pixels: rebuild when the viewport really changes.
  let w = window.innerWidth;
  let h = window.innerHeight;
  let timer: number | undefined;
  const onResize = () => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (window.innerWidth === w && (touch || window.innerHeight === h)) return;
    w = window.innerWidth;
    h = window.innerHeight;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      ctx.revert();
      teardownScenes();
      resetStyles();
      ctx = build();
      ScrollTrigger.refresh();
    }, 220);
  };
  window.addEventListener('resize', onResize);

  return () => {
    window.removeEventListener('resize', onResize);
    ctx.revert();
    teardownScenes();
    resetStyles();
    stopScroll();
  };
}

function initStatic() {
  // Reduced motion: compositions are shown still, with their captions beside them.
  $$('[data-scene]').forEach((wrap) => wrap.classList.add('is-static'));
  $('[data-scene="one"] .gallery')?.classList.add('gallery--switch');
  return () => {
    $$('[data-scene]').forEach((wrap) => wrap.classList.remove('is-static'));
    $('[data-scene="one"] .gallery')?.classList.remove('gallery--switch');
  };
}

/* ——————————————————— Portfolio: filters + lightbox ——————————————————— */

function initPortfolio() {
  const list = $('[data-masonry]');
  const filterBar = $('[data-filters]');
  const status = $('[data-filter-status]');
  const dialog = $<HTMLDialogElement>('[data-lightbox]');
  if (!list || !filterBar || !dialog) return;

  const items = $$<HTMLLIElement>('.masonry__item', list);
  const more = $('[data-more]');
  const isShown = (li: HTMLLIElement) => !li.hidden && li.offsetParent !== null;
  more?.querySelector('button')?.addEventListener('click', (e) => {
    list.removeAttribute('data-collapsed');
    (e.currentTarget as HTMLElement).setAttribute('aria-expanded', 'true');
    more.hidden = true;
    items.find((li) => li.hasAttribute('data-extra'))?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    ScrollTrigger.refresh();
  });
  const buttons = $$<HTMLButtonElement>('button[data-filter]', filterBar);
  const intro = $('[data-editorial-intro]');
  // Fashion frames carry the sizes their editorial spread needs; the browser upgrades the
  // source when they are swapped in (and keeps the larger one afterwards).
  const editorialImgs = $$<HTMLImageElement>('img[data-editorial-sizes]', list);

  filterBar.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-filter]');
    if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
    const filter = btn.dataset.filter!;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

    const animate = !reducedMotion.matches;
    const editorial = filter === 'fashion';
    const viewChanges = editorial !== (list.dataset.view === 'fashion');
    const state = animate ? Flip.getState(intro ? [...items, intro] : items) : null;
    if (filter !== 'all') {
      list.removeAttribute('data-collapsed');
      if (more) more.hidden = true;
    }
    if (viewChanges) {
      if (editorial) {
        list.dataset.view = 'fashion';
        editorialImgs.forEach((img) => (img.sizes = img.dataset.editorialSizes!));
      } else {
        delete list.dataset.view;
      }
      if (intro) intro.hidden = !editorial;
    }
    items.forEach((li) => (li.hidden = filter !== 'all' && li.dataset.category !== filter));
    const shown = items.filter((li) => !li.hidden).length;
    if (status) status.textContent = `Showing ${shown} photograph${shown === 1 ? '' : 's'}${filter === 'all' ? '' : ` in ${btn.firstChild?.textContent?.trim()}`}.`;

    if (state) {
      Flip.from(state, {
        duration: viewChanges ? 1 : 0.8,
        ease: 'power3.inOut',
        absolute: true,
        // frames keep their proportions between views, so a transform-only move is exact
        scale: viewChanges,
        stagger: 0.012,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.2, ease: 'power2.out' }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  });

  // Lightbox (native <dialog>: focus trapping, Esc and inert background come for free)
  const lbImg = $<HTMLImageElement>('[data-lb-img]', dialog)!;
  const lbCount = $('[data-lb-count]', dialog)!;
  const lbCaption = $('[data-lb-caption]', dialog)!;
  let visible: HTMLLIElement[] = [];
  let index = 0;
  let opener: HTMLElement | null = null;

  const show = (i: number) => {
    index = (i + visible.length) % visible.length;
    const img = $<HTMLImageElement>('img', visible[index])!;
    lbImg.classList.add('is-loading');
    lbImg.onload = () => lbImg.classList.remove('is-loading');
    lbImg.removeAttribute('src');
    lbImg.sizes = '92vw';
    lbImg.srcset = img.srcset;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbImg.width = img.width;
    lbImg.height = img.height;
    lbCaption.textContent = img.alt;
    lbCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;
  };

  list.addEventListener('click', (e) => {
    const tile = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-open]');
    if (!tile) return;
    visible = items.filter(isShown);
    opener = tile;
    show(visible.indexOf(tile.closest('li')!));
    lenis?.stop();
    dialog.showModal();
    $<HTMLButtonElement>('[data-lb-close]', dialog)?.focus();
  });

  $('[data-lb-prev]', dialog)!.addEventListener('click', () => show(index - 1));
  $('[data-lb-next]', dialog)!.addEventListener('click', () => show(index + 1));
  $('[data-lb-close]', dialog)!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as HTMLElement).classList.contains('lightbox__stage')) dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  dialog.addEventListener('close', () => {
    lenis?.start();
    opener?.focus({ preventScroll: true });
  });

  // swipe
  let x0: number | null = null;
  dialog.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  dialog.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
}

/* ——————————————————— Boot ——————————————————— */

// The inquiry is ready at once (a #inquire link may open it on arrival); motion waits for fonts.
initInquiry();
document.addEventListener('sp:modal', (e) => ((e as CustomEvent<boolean>).detail ? lenis?.stop() : lenis?.start()));

const boot = () => {
  initPortfolio();
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', initMotion);
  mm.add('(prefers-reduced-motion: reduce)', initStatic);
};

// Flip needs final image boxes; sizes are fixed by CSS, so fonts are the only thing worth awaiting.
document.fonts.ready.then(boot);
