// @ts-check
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

// Publication switch (see src/data/release.ts): production by default, PUBLIC_RELEASE=false for the concept.
const release = process.env.PUBLIC_RELEASE !== 'false';
/** The client-approved production domain, and the Cloudflare Pages host that serves the concept. */
const PRODUCTION_URL = 'https://sincerelyprod.com';
const PAGES_URL = 'https://sincerely-concept.pages.dev';
const site = process.env.SITE_URL ?? (release ? PRODUCTION_URL : PAGES_URL);

/** Cloudflare Pages response headers, written per build so indexing follows the release switch. */
const headers = () => ({
  name: 'pages-headers',
  hooks: {
    'astro:build:done': async (/** @type {{ dir: URL }} */ { dir }) => {
      const all = [
        ...(release ? [] : ['X-Robots-Tag: noindex, nofollow']),
        'X-Content-Type-Options: nosniff',
        'Referrer-Policy: strict-origin-when-cross-origin',
        'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
        "Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
        'X-Frame-Options: DENY',
      ];
      const body = [
        '/*',
        ...all.map((h) => `  ${h}`),
        '',
        '/_astro/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '',
        // Released, the same build is still reachable on its pages.dev host: keep that copy out of
        // search so only the production domain is indexed (its canonical already points there).
        ...(release ? [`${PAGES_URL}/*`, '  X-Robots-Tag: noindex', ''] : []),
      ].join('\n');
      await writeFile(new URL('_headers', dir), body);
    },
  },
});

// Static output: the whole experience is a single prerendered page; /api/inquiry is a Pages Function.
export default defineConfig({
  site,
  output: 'static',
  build: { inlineStylesheets: 'always' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
  integrations: [headers()],
});
