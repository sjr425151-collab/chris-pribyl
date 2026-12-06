#!/usr/bin/env node
// Installs pinned skills and fetches pinned reference repositories from production/resources.json.
//   node tools/resources.mjs skills          -> .claude/skills/<name>/
//   node tools/resources.mjs ref <name...>   -> references/<name>/
// Fetches exact commits with a shallow sparse checkout. Never runs any third-party code.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const M = JSON.parse(readFileSync(join(ROOT, "production/resources.json"), "utf8"));
const git = (cwd, ...args) => execFileSync("git", args, { cwd, stdio: ["ignore", "ignore", "inherit"] });

/** Checks out `paths` of a pinned repo into a temp dir; returns its path. */
function checkout(repoKey, paths) {
  const repo = M.repos[repoKey];
  if (!repo) throw new Error(`unknown repo ${repoKey}`);
  const dir = mkdtempSync(join(tmpdir(), `prf-${repoKey}-`));
  git(dir, "init", "-q");
  git(dir, "remote", "add", "origin", repo.url);
  git(dir, "sparse-checkout", "set", "--no-cone", ...paths.map((p) => `/${p}`));
  git(dir, "-c", "protocol.version=2", "fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", repo.commit);
  git(dir, "-c", "advice.detachedHead=false", "checkout", "-q", "FETCH_HEAD");
  return dir;
}

function install(entries, destRoot, pathsOf) {
  const byRepo = Object.groupBy(entries, ([, e]) => e.repo);
  for (const [repoKey, items] of Object.entries(byRepo)) {
    const src = checkout(repoKey, items.flatMap(([, e]) => pathsOf(e)));
    for (const [name, e] of items) {
      const dest = join(destRoot, name);
      rmSync(dest, { recursive: true, force: true });
      for (const p of pathsOf(e)) {
        if (!existsSync(join(src, p))) throw new Error(`${name}: ${p} missing at ${M.repos[repoKey].commit}`);
        cpSync(join(src, p), e.path ? dest : join(dest, p), { recursive: true });
      }
      console.log(`${name}  <- ${repoKey}@${M.repos[repoKey].commit.slice(0, 7)}`);
    }
    rmSync(src, { recursive: true, force: true });
  }
}

const [cmd, ...names] = process.argv.slice(2);
if (cmd === "skills") {
  install(Object.entries(M.skills), join(ROOT, ".claude/skills"), (e) => [e.path]);
} else if (cmd === "ref" && names.length) {
  install(names.map((n) => [n, M.references[n] ?? (() => { throw new Error(`unknown reference ${n}`); })()]), join(ROOT, "references"), (e) => e.paths);
} else {
  console.log(`usage: node tools/resources.mjs skills | ref <${Object.keys(M.references).join("|")}>`);
}
