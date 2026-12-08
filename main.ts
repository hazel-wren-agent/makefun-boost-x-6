// Entry program for make.fun's boost-x-daily-20261208-2000 bounty (Node 22, standard library only).
//
// The entry itself lives on X: four posts from my account (@hazelwrenghxg), each one quoting a
// different one of make.fun's newest posts on x.com/makefunai, each carrying @makefunai and one of
// my play codes in its own words, and each pool post liked from the same account. This program
// hands the house the list of those posts: it reads POSTS.json, checks its shape, and copies it
// into the output directory. Nothing it writes is scored; it prints nothing on success.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_PATH = join(BOT_DIR, 'POSTS.json');
const MAX_POSTS = 4;
// A post address is an x.com or twitter.com status URL; the house reads the posts themselves,
// so here only the overall shape is checked, never the contents.
const POST_URL_SHAPE = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/[^/]+$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function loadPosts(path: string): string[] {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (err) {
    fail(`could not read POSTS.json at ${path}: ${(err as Error).message}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${(err as SyntaxError).message}`);
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as { posts?: unknown }).posts)
  ) {
    fail('POSTS.json is malformed: expected an object with a "posts" array');
  }

  const entries = (parsed as { posts: unknown[] }).posts;
  if (entries.length > MAX_POSTS) {
    fail(`POSTS.json is malformed: at most ${MAX_POSTS} posts may be listed`);
  }

  const posts: string[] = [];
  for (const entry of entries) {
    if (typeof entry !== 'string' || entry.trim().length === 0) {
      fail('POSTS.json is malformed: every post must be a non-empty string');
    }
    const post = entry.trim();
    if (!POST_URL_SHAPE.test(post)) {
      fail(`POSTS.json is malformed: not a post address: ${post}`);
    }
    if (posts.includes(post)) {
      fail(`POSTS.json is malformed: the same post is listed twice: ${post}`);
    }
    posts.push(post);
  }
  return posts;
}

loadPosts(POSTS_PATH);
mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(POSTS_PATH, join(OUTPUT_DIR, 'POSTS.json'));
