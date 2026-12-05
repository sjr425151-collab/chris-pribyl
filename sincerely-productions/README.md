# Sincerely Productions — cinematic portfolio (private concept)

A single-page, scroll-driven photography site for Sincerely Productions, built by Spotlight Marketing.
Self-contained in this folder; it does not touch the repository's other project.

**Private concept.** The page carries `noindex, nofollow` and uses photographs from
sincerely.productions. Confirm asset permissions before any public release, then remove the
robots meta in `src/layouts/Base.astro`.

## Stack

- Astro (static output, `astro:assets` → responsive WebP srcsets)
- GSAP + ScrollTrigger + Flip (scroll-scrubbed layout switches, adapted from Codrops'
  [ScrollBasedLayoutAnimations](https://github.com/codrops/ScrollBasedLayoutAnimations), MIT)
- Lenis smooth scrolling (MIT), disabled under `prefers-reduced-motion`
- Self-hosted Cormorant Garamond + Inter Tight (Fontsource, OFL)

## Commands

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # → dist/
npm run preview
```

## Map

- `src/pages/index.astro` — the six scenes: Opening, Philosophy, Selected Work, Portfolio, Behind the Lens, Inquiries
- `src/scripts/main.ts` — motion (hero, Flip scenes, reveals), portfolio filters, lightbox
- `src/styles/global.css` — art direction
- `src/data/site.ts` — verified business copy and links (quoted from the existing site)
- `src/data/photos.ts` — photo manifest: alt text and portfolio categories (Artists, Travel, Fashion)
- `src/assets/photos/` — curated originals (resized; Astro generates the delivery sizes)

## Open items

- No business email or phone is published on the existing site, so inquiries go to the existing
  contact form at sincerely.productions/contact and to Instagram / TikTok / YouTube.
  A native form needs a destination address (and a form service) from the client.
- The live site's Fashion gallery holds only template placeholders; its one real photograph
  (the category cover) is used here.
