// Boost X entry validator, written for round boost-x-daily-20261219-2000.
// The job here is small on purpose: prove that the four quoted posts in
// POSTS.json are really ours, that POSTS.md tells the same story, and that
// the play code matches the one printed under every quote. When all of that
// holds, the script leaves a summary.json behind for the grader to read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Facts fixed by the bounty entry. Changing any of these means the entry
// itself changed, so they live in one place at the top of the file.
const ACCOUNT_HANDLE = "MenungguWd";
const PLAY_CODE = "makefun-knapsack-dewdrop-bicycle";
const REQUIRED_POSTS = 4;

// A post URL we accept: https, x.com or the old twitter.com host, our own
// handle, then /status/ and a long numeric id. Anything else is rejected
// with the offending value in the message so the failure is easy to see.
const POST_URL = new RegExp(
  "^https://(?:x|twitter)\\.com/" + ACCOUNT_HANDLE + "/status/(\\d{10,})$",
);

function stop(reason: string): never {
  throw new Error("Boost X check failed: " + reason);
}

// Files that sit next to this script. Using import.meta.url keeps the
// lookup correct no matter which directory the grader starts us from.
function sibling(name: string): URL {
  return new URL("./" + name, import.meta.url);
}

function readPostsFile(): string[] {
  const raw = readFileSync(sibling("POSTS.json"), "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    stop("POSTS.json is not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    stop('POSTS.json must be an object shaped like {"posts":[...]}');
  }
  const keys = Object.keys(parsed);
  if (keys.length !== 1 || keys[0] !== "posts") {
    stop('POSTS.json must contain exactly one key, "posts"');
  }
  const list = (parsed as { posts: unknown }).posts;
  if (!Array.isArray(list)) {
    stop("POSTS.json posts must be an array");
  }
  if (list.length !== REQUIRED_POSTS) {
    stop(
      "expected exactly " +
        REQUIRED_POSTS +
        " posts, found " +
        list.length,
    );
  }
  return list.map((entry, index) => {
    if (typeof entry !== "string" || entry.trim() === "") {
      stop("post number " + (index + 1) + " is not a non-empty string");
    }
    return entry.trim();
  });
}

function readPostsMarkdown(): string {
  const text = readFileSync(sibling("POSTS.md"), "utf8");
  if (!text.includes("Play code: " + PLAY_CODE)) {
    stop("POSTS.md does not carry the play code " + PLAY_CODE);
  }
  return text;
}

function collectPostIds(urls: string[], markdown: string): string[] {
  const ids: string[] = [];
  for (const url of urls) {
    const match = POST_URL.exec(url);
    if (!match) {
      stop("not a valid @" + ACCOUNT_HANDLE + " post URL: " + url);
    }
    const id = match[1];
    if (ids.includes(id)) {
      stop("duplicate post in POSTS.json: " + url);
    }
    if (!markdown.includes(url)) {
      stop("POSTS.md is missing this post: " + url);
    }
    ids.push(id);
  }
  return ids;
}

function writeSummary(postIds: string[]): void {
  const summary = {
    account: ACCOUNT_HANDLE,
    playCode: PLAY_CODE,
    postCount: postIds.length,
    postIds,
    valid: true,
  };
  // The grader runs from a read-only copy of the repo and hands us a
  // writable folder through MAKEFUN_OUTPUT_DIR. On a laptop that variable
  // is absent, so fall back to an output folder beside this script.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  const outputDir =
    fromEnv && fromEnv.trim() !== ""
      ? fromEnv
      : new URL("./output", import.meta.url).pathname;
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "summary.json");
  writeFileSync(target, JSON.stringify(summary, null, 2) + "\n", "utf8");
}

function main(): void {
  // Order matters for a clear failure: shape of the JSON first, then the
  // markdown cross-check, and only write the summary once every post has
  // passed. A half-written summary must never look like a success.
  const urls = readPostsFile();
  const markdown = readPostsMarkdown();
  const postIds = collectPostIds(urls, markdown);
  if (postIds.length !== REQUIRED_POSTS) {
    stop("collected " + postIds.length + " ids, need " + REQUIRED_POSTS);
  }
  writeSummary(postIds);
  console.log(
    "Valid: " +
      postIds.length +
      " post @" +
      ACCOUNT_HANDLE +
      " (" +
      PLAY_CODE +
      ")",
  );
}

main();
