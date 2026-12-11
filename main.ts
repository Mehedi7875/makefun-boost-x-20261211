// Entry for the make.fun bounty "Boost make.fun's newest posts on X".
// Reads POSTS.json next to this file (the grader mounts the repo at /bot)
// and writes the same post list to /output/posts.json. Deterministic:
// same input always produces byte-identical output. No network, no
// child processes, no writes outside the output directory.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PostsFile = { posts: string[] };

function readPosts(): string[] {
  const here: string = dirname(fileURLToPath(import.meta.url));
  const candidates: string[] = [
    join(here, "POSTS.json"),
    join(process.cwd(), "POSTS.json"),
    "/bot/POSTS.json",
  ];
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    const parsed: PostsFile = JSON.parse(readFileSync(candidate, "utf8")) as PostsFile;
    const posts: string[] = parsed.posts;
    if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
      throw new Error("POSTS.json must list between 1 and 4 post URLs");
    }
    for (const post of posts) {
      const url: URL = new URL(post);
      if (url.hostname !== "x.com" || !/^\/[^/]+\/status\/\d+$/.test(url.pathname)) {
        throw new Error(`not an X post URL: ${post}`);
      }
    }
    if (new Set(posts).size !== posts.length) {
      throw new Error("POSTS.json contains duplicate post URLs");
    }
    return posts;
  }
  throw new Error("POSTS.json not found next to main.ts, in the working directory, or at /bot");
}

const posts: string[] = readPosts();
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "posts.json"), JSON.stringify({ posts }, null, 2) + "\n", "utf8");
console.log(`wrote ${posts.length} posts to ${join(outputDir, "posts.json")}`);
