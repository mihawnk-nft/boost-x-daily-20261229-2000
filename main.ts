// Entry program for the make.fun boost-x-daily-20261229-2000 bounty.
// Node 22, standard library only, no network.
//
// The real entry is the list of X posts in POSTS.json: up to four posts
// from one public account, each quoting or directly replying to a
// different @makefunai pool post (id at or above the floor post
// 2134386836470653401), each answered pool post liked from that same
// account, and each post carrying make.fun and/or @makefunai plus the
// entrant's play code in its own words.
//
// This program only has to validate that list, copy POSTS.json into the
// output directory byte for byte, and exit 0. It writes identical bytes
// on every run, so the grader's two runs agree.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const sourcePath = join(botDir, 'POSTS.json');

const raw = readFileSync(sourcePath, 'utf8');
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object with a "posts" array');
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length > 4) {
  throw new Error(`POSTS.json names ${posts.length} posts; at most 4 are allowed`);
}

const addressPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15}\/status|i\/web\/status)\/\d+([?#].*)?$/;
for (const post of posts) {
  if (typeof post !== 'string' || !addressPattern.test(post)) {
    throw new Error(`POSTS.json entry is not an X post address: ${String(post)}`);
  }
}

const seen = new Set<string>();
for (const post of posts as string[]) {
  const id = post.match(/\/status\/(\d+)/)?.[1] ?? post;
  if (seen.has(id)) {
    throw new Error(`POSTS.json names post ${id} twice`);
  }
  seen.add(id);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, 'POSTS.json'));
