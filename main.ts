// Boost X entry validator: reads POSTS.json, checks the four post URLs,
// and writes a deterministic summary to output/summary.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

type PostsFile = { account: string; playCode: string; posts: string[] };

const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
const data = JSON.parse(raw) as PostsFile;

const pattern = /^https:\/\/x\.com\/MenungguWd\/status\/(\d{10,})$/;
const ids: string[] = [];
for (const url of data.posts) {
  const match = pattern.exec(url.trim());
  if (!match) throw new Error(`Invalid post URL: ${url}`);
  if (ids.includes(match[1])) throw new Error(`Duplicate post: ${url}`);
  ids.push(match[1]);
}
if (data.posts.length !== 4) throw new Error("Exactly four posts required");
if (!data.playCode.startsWith("makefun-")) throw new Error("Bad play code");

mkdirSync(new URL("./output", import.meta.url), { recursive: true });
const summary = {
  account: data.account,
  playCode: data.playCode,
  postCount: ids.length,
  postIds: ids,
  valid: true,
};
writeFileSync(
  new URL("./output/summary.json", import.meta.url),
  JSON.stringify(summary, null, 2) + "\n",
);
console.log(`OK ${ids.length} posts for @${data.account} (${data.playCode})`);
