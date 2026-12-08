// make.fun boost-x-daily-20261208-2000 — entry program (Node 22, standard library only).
//
// What the entry is: four posts on X from my account (@hazelwrenghxg). Each one quotes a
// different recent post by @makefunai, says something of its own about the story it answers,
// names @makefunai, carries one of my play codes, and the pool post it answers is liked from
// the same account. The house grades those posts on X itself; this program only hands over
// their addresses. It loads POSTS.json from the bot directory, refuses to pass on a list that
// is not shaped like a set of post addresses, and writes the file to the output directory.
//
// Local run:  mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsFile = join(botDir, 'POSTS.json');
const POST_LIMIT = 4;
const ADDRESS_PATTERN = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[^/]+$/;

function die(reason: string): never {
  console.error(`main.ts: ${reason}`);
  process.exit(1);
}

function readPostList(file: string): string[] {
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch (err) {
    die(`cannot open ${file}: ${(err as Error).message}`);
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    die(`${file} does not parse as JSON`);
  }

  const posts = (data as { posts?: unknown } | null)?.posts;
  if (!Array.isArray(posts)) {
    die('POSTS.json must be an object whose "posts" value is an array');
  }
  if (posts.length === 0) {
    die('POSTS.json names no posts; an entry has to hand over at least one');
  }
  if (posts.length > POST_LIMIT) {
    die(`POSTS.json names ${posts.length} posts; the bounty takes at most ${POST_LIMIT}`);
  }

  const seen = new Set<string>();
  for (const item of posts) {
    if (typeof item !== 'string' || item !== item.trim() || !ADDRESS_PATTERN.test(item)) {
      die(`not a post address: ${String(item)}`);
    }
    if (seen.has(item)) {
      die(`the same post is named twice: ${item}`);
    }
    seen.add(item);
  }
  return [...seen];
}

readPostList(postsFile);
mkdirSync(outputDir, { recursive: true });
copyFileSync(postsFile, join(outputDir, 'POSTS.json'));
