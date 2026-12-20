// Validator entry Boost X.
// Membaca POSTS.json, memastikan tepat empat URL @MenungguWd yang unik,
// lalu mencocokkannya dengan POSTS.md (termasuk play code-nya).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXPECTED_COUNT = 4;
const ACCOUNT = "MenungguWd";
const PLAY_CODE = "makefun-knapsack-dewdrop-bicycle";

function fail(message: string): never {
  throw new Error(message);
}

const here = (name: string) => new URL(`./${name}`, import.meta.url);

const parsed: unknown = JSON.parse(readFileSync(here("POSTS.json"), "utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  Object.keys(parsed).join(",") !== "posts" ||
  !Array.isArray((parsed as { posts: unknown }).posts)
) {
  fail('POSTS.json harus berbentuk {"posts":[...]}');
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length !== EXPECTED_COUNT) {
  fail(`Butuh tepat ${EXPECTED_COUNT} post, ditemukan ${posts.length}`);
}

const markdown = readFileSync(here("POSTS.md"), "utf8");
if (!markdown.includes(`Play code: ${PLAY_CODE}`)) {
  fail("POSTS.md tidak memuat play code yang benar");
}

const urlPattern = new RegExp(
  `^https://(?:x|twitter)\\.com/${ACCOUNT}/status/(\\d{10,})$`,
);
const seenIds = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") fail("Setiap post harus string URL");
  const url = entry.trim();
  const match = urlPattern.exec(url);
  if (!match) fail(`URL post tidak valid: ${url}`);
  if (seenIds.has(match[1])) fail(`Post duplikat: ${url}`);
  seenIds.add(match[1]);
  if (!markdown.includes(url)) fail(`POSTS.md kehilangan ${url}`);
}

const summary = {
  account: ACCOUNT,
  playCode: PLAY_CODE,
  postCount: seenIds.size,
  postIds: [...seenIds],
  valid: true,
};
// Grader make.fun: salinan repo read-only, output hanya boleh ditulis
// ke MAKEFUN_OUTPUT_DIR. Lokal: fallback ./output di samping main.ts.
const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? new URL("./output", import.meta.url).pathname;
mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "summary.json"),
  JSON.stringify(summary, null, 2) + "\n",
);
console.log(`Valid: ${seenIds.size} post @${ACCOUNT} (${PLAY_CODE})`);
