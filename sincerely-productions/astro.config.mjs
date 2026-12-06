// @ts-check
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

// Publication switch (see src/data/release.ts): concept by default, PUBLIC_RELEASE=true to publish.
const release = process.env.PUBLIC_RELEASE === 'true';
const site = process.env.SITE_URL ?? (release ? 'https://www.sincerely.productions' : 'https://sincerely-concept.pages.dev');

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
      const body = ['/*', ...all.map((h) => `  ${h}`), '', '/_astro/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n');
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
