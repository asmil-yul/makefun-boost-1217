// Boost X validator: POSTS.json holds {"posts":[...]} beside this file.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const folder = dirname(fileURLToPath(import.meta.url));
const text = readFileSync(join(folder, "POSTS.json"), "utf8");
const data = JSON.parse(text) as { posts?: unknown };
if (!Array.isArray(data.posts)) throw new Error("posts array required");
const list: unknown[] = data.posts;
if (list.length < 1 || list.length > 4) throw new Error("want 1-4 posts");
const shape = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const item of list) {
  if (typeof item !== "string" || !shape.test(item)) throw new Error("bad url");
  if (seen.has(item)) throw new Error("duplicate url");
  seen.add(item);
}
console.log(`OK: ${list.length} unique post URLs validated.`);
const out = process.env.MAKEFUN_OUTPUT_DIR;
if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "POSTS.json"), text); }
