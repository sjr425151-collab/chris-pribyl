// Publication switch. The client has approved publication: every build is the production release
// (sincerelyprod.com) unless built with PUBLIC_RELEASE=false, which gives the labelled concept.
// Concept: noindex everywhere, "Unofficial design concept" labels, canonical on the preview host.
// Release: indexable, labels removed, canonical/sitemap on the production domain, sincerelyprod.com
// (set in astro.config.mjs); the pages.dev copy stays noindex.
export const release = import.meta.env.PUBLIC_RELEASE !== 'false';
