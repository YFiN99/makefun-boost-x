// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty.
//
// The scored work is the list of X posts in POSTS.json: up to four public posts
// from one account, each quoting or replying directly to a different recent
// @makefunai post, each carrying make.fun or @makefunai and the entrant's play
// code. The house reads POSTS.json from this repository and the posts' counts
// from X; this program only has to hand the list to the grader.
//
// Contract: copy POSTS.json from the repository root into the output directory
// and exit 0. MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR override the default
// /bot and /output locations when running outside the grader's container.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(repoDir, 'POSTS.json');
const target = join(outputDir, 'POSTS.json');

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

if (!existsSync(source)) {
  fail(`POSTS.json not found in ${repoDir}`);
}

// Sanity-check the list shape before handing it over: a JSON object whose
// "posts" array holds at most four post addresses, each an x.com status URL.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must hold a "posts" array');
}
if (posts.length > 4) {
  fail(`POSTS.json lists ${posts.length} posts; at most 4 are allowed`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(post)) {
    fail(`not an X post address: ${String(post)}`);
  }
}

if (new Set(posts).size !== posts.length) {
  fail('POSTS.json lists the same post twice');
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, target);
console.log(`boost-x entry: copied POSTS.json (${posts.length} post(s)) to ${target}`);
