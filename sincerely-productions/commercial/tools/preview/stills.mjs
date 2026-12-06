// Renders stills at film times (s) from one bundle: node tools/preview/stills.mjs out/dir [--scale 0.5] 1.5 6 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const dir = args.shift();
let scale = 0.5;
if (args[0] === "--scale") {
  args.shift();
  scale = Number(args.shift());
}
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Sincerely", inputProps: { audio: "none" } });
for (const s of args) {
  const frame = Math.round(Number(s) * 30);
  await renderStill({ serveUrl, composition, frame, output: `${dir}/t${String(s).padStart(5, "0")}.png`, scale, inputProps: { audio: "none" } });
  process.stdout.write(`${s} `);
}
process.stdout.write("\n");
