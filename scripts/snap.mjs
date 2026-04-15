с/**
 * Fast screenshot tool. Bundles once, then renders any number of frames instantly.
 * Usage: node scripts/snap.mjs 0 10 20 35 44
 * Output: dev-export/frames/frame-0000.png, frame-0010.png, etc.
 */
import { renderStill, selectComposition } from "@remotion/renderer";
import { bundle } from "@remotion/bundler";
import path from "path";
import fs from "fs";

const OUTPUT_DIR = "dev-export/frames";
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const frames = process.argv
  .slice(2)
  .map(Number)
  .filter((n) => !isNaN(n));

if (!frames.length) {
  console.log("Usage: node scripts/snap.mjs <frame1> <frame2> ...");
  process.exit(1);
}

console.log("Bundling project (one time)...");
const bundled = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  onProgress: (p) => {
    if (p % 25 === 0) process.stdout.write(`  bundle ${p}%\r`);
  },
});
console.log("Bundle ready.\n");

const composition = await selectComposition({
  serveUrl: bundled,
  id: "MyComp",
});

for (const f of frames) {
  const out = path.join(
    OUTPUT_DIR,
    `frame-${String(f).padStart(4, "0")}.png`,
  );
  await renderStill({
    composition,
    serveUrl: bundled,
    output: out,
    frame: f,
  });
  console.log(`  frame ${f} -> ${out}`);
}

console.log("\nDone!");
