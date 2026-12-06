# Sincerely Productions — cinematic portfolio (private concept)

A single-page, scroll-driven photography site for Sincerely Productions, built by Spotlight Marketing.
Self-contained in this folder; it does not touch the repository's other project.

**Private concept until release is authorised.** One switch controls publication
(`src/data/release.ts`):

| | Concept (default build) | Release (`PUBLIC_RELEASE=true npm run build`) |
|---|---|---|
| Indexing | `noindex` meta, `X-Robots-Tag`, `robots.txt` disallows all | indexable, `robots.txt` allows, sitemap linked |
| Labels | "Unofficial design concept" in hero and footer | removed |
| Canonical, OG, JSON-LD | `https://sincerely-concept.pages.dev` | `https://www.sincerely.productions` (override with `SITE_URL`) |

Build for release only once the client has approved publication and photo usage.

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
- `src/components/Inquiry.astro`, `src/scripts/inquiry.ts` — the guided project inquiry
- `src/data/inquiry.ts` — its choices (categories, artist settings, timeframes, investment bands),
  shared by the page and the backend
- `functions/api/inquiry.ts` — Cloudflare Pages Function that validates inquiries and hands them to the
  Spotlight Lead Gateway
- `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`; `_headers` is written per build by
  `astro.config.mjs`
- `src/styles/global.css` — art direction
- `src/data/site.ts` — verified business copy and links (quoted from the existing site)
- `src/data/photos.ts` — photo manifest: alt text and portfolio categories (Artists, Travel, Fashion)
- `src/assets/photos/` — curated originals (resized; Astro generates the delivery sizes)

## Signature scene

The signature scene sits between Behind the Lens and the inquiry section (`src/components/Signature.astro`,
`buildSignature` in `src/scripts/main.ts`). It is built from the studio photograph `silhouette-01`
and runs as one pinned, scrubbed timeline:

1. The photograph sits in an editorial frame on ink.
2. The lights come up on the studio.
3. The artist steps out of the frame: his hands and hair break its edges while the motto,
   *Made to be felt, / not just seen.*, passes behind him.
4. The lights go down on *Let's create something meaningful.* and **Begin an inquiry**, which
   opens the guided inquiry.

**Layers.** Three layers move at different rates: the wall (clean plate) recedes, the type
crosses, and the artist (transparent cutout) comes forward. The photograph is never edited.

**Assets.** About 140 KB of WebP at full size. The cutout and plate are made by
`tools/cutout/` (see its README).

**Reduced motion or no JavaScript.** The finished composition shows as a still, followed by the
invitation.

## Guided project inquiry

Every inquiry CTA (nav *Inquire*, *Begin an inquiry* in the signature scene and the contact section,
the footer link, and any `/#inquire` link) opens a full-screen consultation with Gerardo.

**Design.** It is set like the rest of the site:
- the site header's furniture: the signature, chapter numerals with the nav underline, and Close;
- each question as an editorial statement at section-title scale, with the actual ask beneath it
  in body copy;
- answers as an index of serif words with filter-style superscript numbers;
- serif fields on hairlines;
- the CTA for Continue.

The photograph behind it begins with the signature scene's studio portrait, then follows the chosen
category, in monochrome under the contact section's ink gradient. On phones the photograph sits
above the conversation and the chapters become six short rules.

One question at a time, in six chapters:

1. **The work.** *Every project is chosen with intention.* Artists, Travel, Fashion, Something
   else.
   - *Artists only:* *On stage, in studio and on the street.* Where does the story happen?
2. **The vision.** *The story behind it.* Free text, at least 20 characters.
3. **The moment.** *Every story has its moment.* Choices, or a specific date (no past dates).
4. **The place.** *And somewhere to begin.* Optional.
5. **The investment.** *Craft before commerce.* Budget bands or "I'd rather talk it through"; the
   page says it isn't a quote.
6. **The introduction.** *Sincerely, you.* Name and email (required), phone or Instagram
   (optional), a review of every answer with Edit links, then send.

How it behaves:

- **Answering.** Choices advance on their own, and keys 1–9 pick a choice. Enter continues;
  Ctrl/⌘+Enter continues from the vision field. Back keeps every answer.
- **Saving.** Answers are kept in `sessionStorage` until the inquiry is sent, so closing or
  reloading loses nothing.
- **Accessibility.** The conversation is a native `<dialog>`, with focus moved to each question,
  a progress bar with values, inline errors tied to fields, and a live region.
- **Reduced motion.** Under reduced motion the transitions are removed.
- **Without JavaScript,** the CTAs fall back to the official contact page.

**Delivery: through the Spotlight Lead Gateway.** The page posts to its own `/api/inquiry`
(unchanged for the page). That Pages Function checks the request and forwards it, server to server, to
the Spotlight Lead Gateway with this site's credential. The gateway stores the inquiry before anything
else, then delivers the notification email and retries it until the provider accepts it. The page shows
"Thank you" only after the gateway has stored the inquiry, so an email outage can no longer lose one.

- **Errors:** a gateway outage, a dropped connection, rate limiting or unconfigured delivery is shown
  plainly, with the answers kept and the chance to retry. Unconfigured delivery also offers
  *Copy my inquiry*, the contact page and Instagram.
- **Spam:** a honeypot field and a minimum completion time, enforced here and again by the gateway.
- **Duplicates:** one UUID per set of answers, reused on retry; the gateway stores and sends each
  inquiry once.
- **Validation:** same-origin check, 16 KB body limit, and validation against the same choice lists as
  the page, here and again in the gateway (`clients/sincerely-productions.json` in the gateway repository).
- **Credentials:** the gateway credential is a Cloudflare secret read only by the Pages Function. It is
  never sent to the browser. Notification recipients are configured in the gateway, never here.
- **Privacy:** no visitor data is logged. The gateway keeps inquiries for 180 days.

**To switch on live delivery** (only after Spotlight has verified the gateway's production
environment and the studio's inbox): Cloudflare Pages → `sincerely-concept` → Settings → Variables
and secrets, then redeploy:

| Name | Type | Value |
|---|---|---|
| `LEAD_GATEWAY_URL` | Text | The gateway's leads endpoint, `https://<project>.supabase.co/functions/v1/lead-gateway/v1/leads` |
| `LEAD_GATEWAY_SECRET` | Secret | This site's gateway credential (`lgs_…`), issued by Spotlight |

Until both are set, the endpoint answers `503 not_configured` and the page offers the fallbacks above.

Each email has the subject `New inquiry — <Category> · <Name>`, every answer in the order asked,
and the visitor as reply-to, so Gerardo can answer with one click.

## Open items

- **Live inquiry delivery** needs the studio's verified inbox (configured in the gateway) and the gateway
  values above. No business email is published on the existing site.
- **Investment bands** in `src/data/inquiry.ts` should be confirmed by Gerardo.
- The live site's Fashion gallery holds only template placeholders; its one real photograph
  (the category cover) is used here.
