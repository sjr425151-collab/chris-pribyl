// Sincerely Productions: brand tokens and copy, taken from the client's website
// (sincerely.productions) via the concept site's src/data/site.ts. Nothing here is invented.
// The end card carries the production domain the client approved, sincerelyprod.com.

export const COLOR = {
  ink: "#0c0b0a", // the website's ground
  paper: "#ede6da", // the website's type colour
  flash: "#fffaf2", // a warm photographic flash
} as const;

export const FONT = {
  serif: "'Cormorant Garamond', serif", // the website's display face (OFL)
  sans: "'Inter Tight', sans-serif", // the website's text face (OFL)
} as const;

/** On-screen copy: the client's own words. */
export const COPY = {
  intention: ["Every project is", "chosen with intention."], // site tagline, line 1
  sincerely: ["Every frame is", "created sincerely."], // site tagline, line 2 ("sincerely." set in italic)
  felt: ["Made to be felt,", "not just seen."], // site motto ("not just seen." set in italic)
  cta: "View the portfolio",
  url: "sincerelyprod.com", // the client-approved production domain
} as const;

export const SIGNATURE = { file: "brand/signature.png", w: 1400, h: 1295 } as const;
