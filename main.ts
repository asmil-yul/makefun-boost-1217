// Boost X entry validator for boost-x-daily-20261217-2000.
// POSTS.json sits beside this file; resolve it from this file's own
// location so the program works from any working directory. It checks
// one to four distinct canonical X status URLs and mirrors the file
// into MAKEFUN_OUTPUT_DIR when the harness sets one. No network.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
const posts: unknown[] = parsed.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`Expected 1 to 4 posts, found ${posts.length}`);
}

const canonical = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !canonical.test(post)) {
    throw new Error(`Not a canonical X status URL: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`Duplicate post URL: ${post}`);
  }
  seen.add(post);
}

// Report only after every URL passed shape and uniqueness checks.
console.log(`OK: ${posts.length} unique post URLs validated.`);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), raw);
}
