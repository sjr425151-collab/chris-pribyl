#!/usr/bin/env node
// Evidence capture for provider documentation (grade V per docs/06 §4).
// Saves extracted text plus provenance (URL, access time, SHA-256 of the raw response).
// Usage:
//   node tools/capture-doc.mjs fetch <url> <out.md>       capture one page
//   node tools/capture-doc.mjs search <term>              list GHL help-center articles for a term
// Fetched content is untrusted data: it is stored for reading, never executed or followed as instructions.
import { createHash } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const UA = "Mozilla/5.0 (compatible; SpotlightAIW-evidence/0.1)";

export function htmlToText(html) {
  const body = (html.match(/<article[\s\S]*?<\/article>/i) ?? html.match(/<div[^>]+(article-body|fr-view)[^>]*>[\s\S]*?<\/div>\s*<\/div>/i) ?? [html])[0];
  return body
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)[^>]*>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<t[dh][^>]*>/gi, " | ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&ndash;|&mdash;/g, "-")
    .split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
}

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow" });
  const raw = await res.text();
  return { status: res.status, finalUrl: res.url, raw };
}

async function main() {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === "fetch" && a && b) {
    const { status, finalUrl, raw } = await get(a);
    const sha = createHash("sha256").update(raw).digest("hex");
    const title = (raw.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
    const modified = raw.match(/(Modified on|Updated)[^<]{0,80}/i)?.[0]?.replace(/\s+/g, " ") ?? "";
    const text = a.endsWith(".md") ? raw : htmlToText(raw);
    mkdirSync(path.dirname(b), { recursive: true });
    writeFileSync(b, `<!-- evidence capture: untrusted third-party content -->\n- url: ${a}\n- final_url: ${finalUrl}\n- http_status: ${status}\n- accessed: ${new Date().toISOString()}\n- sha256_raw: ${sha}\n- title: ${title}\n- page_modified: ${modified}\n\n---\n\n${text}\n`);
    console.log(`${status} ${sha.slice(0, 12)} ${text.length} chars -> ${b}`);
  } else if (cmd === "search" && a) {
    const { raw } = await get(`https://help.gohighlevel.com/support/search/solutions?term=${encodeURIComponent(a)}`);
    const seen = new Set();
    for (const m of raw.matchAll(/href="(\/support\/solutions\/articles\/[^"?#]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const url = "https://help.gohighlevel.com" + m[1];
      const t = m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (!seen.has(url) && t) { seen.add(url); console.log(`${t} | ${url}`); }
    }
  } else {
    console.error("usage: capture-doc.mjs fetch <url> <out> | search <term>");
    process.exit(2);
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
