// Boost X entry validator: reads POSTS.json ({"posts":[...]} per brief),
// cross-checks POSTS.md play code, writes output/summary.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

type PostsFile = { posts: string[] };

const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
const data = JSON.parse(raw) as PostsFile;
if (Object.keys(data).length !== 1 || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must be exactly {"posts":[...]}');
}

const md = readFileSync(new URL("./POSTS.md", import.meta.url), "utf8");
const codeMatch = md.match(/^Play code: (makefun-\S+)$/m);
if (!codeMatch) throw new Error("POSTS.md missing exact 'Play code: makefun-...' line");
const playCode = codeMatch[1];

const pattern = /^https:\/\/(?:x|twitter)\.com\/MenungguWd\/status\/(\d{10,})$/;
const ids: string[] = [];
for (const url of data.posts) {
  const match = pattern.exec(url.trim());
  if (!match) throw new Error(`Invalid post URL: ${url}`);
  if (ids.includes(match[1])) throw new Error(`Duplicate post: ${url}`);
  ids.push(match[1]);
  if (!md.includes(url.trim())) throw new Error(`POSTS.md missing ${url}`);
}
if (data.posts.length !== 4) throw new Error("Exactly four posts required");

mkdirSync(new URL("./output", import.meta.url), { recursive: true });
const summary = { account: "MenungguWd", playCode, postCount: ids.length, postIds: ids, valid: true };
writeFileSync(new URL("./output/summary.json", import.meta.url), JSON.stringify(summary, null, 2) + "\n");
console.log(`OK ${ids.length} posts for @MenungguWd (${playCode})`);
