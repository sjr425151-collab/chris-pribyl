// Publication switch. The site builds as a private, clearly labelled concept until the client
// authorises release: then build with PUBLIC_RELEASE=true (and SITE_URL if the address differs).
// Concept: noindex everywhere, "Unofficial design concept" labels, canonical on the preview host.
// Release: indexable, labels removed, canonical/sitemap on the production domain, sincerelyprod.com
// (set in astro.config.mjs); the pages.dev copy stays noindex.
export const release = import.meta.env.PUBLIC_RELEASE === 'true';
