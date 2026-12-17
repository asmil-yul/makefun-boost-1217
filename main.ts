// Validator for POSTS.json — Boost X entry (make.fun)
// Rules: POSTS.json must contain 1-4 unique x.com status URLs.
// Mirrors POSTS.json to MAKEFUN_OUTPUT_DIR when set. Logs OK on success.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

let data: unknown;
try {
  data = JSON.parse(readFileSync(postsPath, "utf8"));
} catch (err) {
  console.error(`FAIL: cannot read/parse POSTS.json: ${(err as Error).message}`);
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error("FAIL: POSTS.json must be a JSON array of URLs");
  process.exit(1);
}
if (data.length < 1 || data.length > 4) {
  console.error(`FAIL: POSTS.json must contain 1-4 URLs, got ${data.length}`);
  process.exit(1);
}

const pattern = /^https:\/\/(www\.)?x\.com\/[A-Za-z0-9_]+\/status\/\d+\/?$/;
const seen = new Set<string>();
for (const item of data) {
  if (typeof item !== "string" || !pattern.test(item)) {
    console.error(`FAIL: invalid x.com status URL: ${JSON.stringify(item)}`);
    process.exit(1);
  }
  const normalized = item.replace(/\/$/, "");
  if (seen.has(normalized)) {
    console.error(`FAIL: duplicate URL: ${item}`);
    process.exit(1);
  }
  seen.add(normalized);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  const target = resolve(outDir);
  if (!existsSync(target)) mkdirSync(target, { recursive: true });
  writeFileSync(join(target, "POSTS.json"), JSON.stringify(data, null, 2) + "\n");
  console.log(`Mirrored POSTS.json to ${join(target, "POSTS.json")}`);
}

console.log(`OK: ${data.length} valid unique x.com status URL(s)`);
for (const url of data) console.log(` - ${url}`);
