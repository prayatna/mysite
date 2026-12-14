import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const blogDir = path.join(root, "client/public/blog");
const errors = [];
const required = ["slug", "title", "excerpt", "date", "readTime", "tags", "author"];

const manifestPath = path.join(blogDir, "index.json");
const posts = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (!Array.isArray(posts)) {
  errors.push("client/public/blog/index.json must be an array of posts, newest first.");
}

const seen = new Set();
let previousTime = Infinity;
for (const post of Array.isArray(posts) ? posts : []) {
  for (const key of required) {
    if (post[key] === undefined || post[key] === "") {
      errors.push(
        `Post "${post.slug ?? "(missing slug)"}" is missing "${key}". Put every field in index.json; markdown files are body only, with no frontmatter.`,
      );
    }
  }
  if (post.slug) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
      errors.push(
        `Slug "${post.slug}" must be lowercase words separated by hyphens, matching client/public/blog/${post.slug}.md.`,
      );
    }
    if (seen.has(post.slug)) {
      errors.push(`Slug "${post.slug}" is duplicated in index.json. Slugs must be unique.`);
    }
    seen.add(post.slug);
    const bodyPath = path.join(blogDir, `${post.slug}.md`);
    if (!fs.existsSync(bodyPath)) {
      errors.push(
        `index.json lists "${post.slug}" but client/public/blog/${post.slug}.md does not exist.`,
      );
    }
  }
  if (!Array.isArray(post.tags)) {
    errors.push(`Post "${post.slug}" tags must be an array.`);
  }
  const time = Date.parse(post.date);
  if (Number.isNaN(time)) {
    errors.push(
      `Post "${post.slug}" has unparseable date "${post.date}". Use a format like "October 23, 2020".`,
    );
  } else if (time > previousTime) {
    errors.push(
      `index.json is not newest-first: "${post.slug}" (${post.date}) is newer than the post above it. Move it up. The home page shows slice(0, 3) as the latest posts.`,
    );
  } else {
    previousTime = time;
  }
}

for (const file of fs.readdirSync(blogDir)) {
  if (!file.endsWith(".md")) continue;
  const slug = file.slice(0, -3);
  if (!seen.has(slug)) {
    errors.push(
      `client/public/blog/${file} has no index.json entry. Add one at the top if it is the newest post, or delete the orphan file.`,
    );
  }
  const markdown = fs.readFileSync(path.join(blogDir, file), "utf8");
  if (markdown.startsWith("---")) {
    errors.push(
      `${file} starts with YAML frontmatter. Metadata lives only in index.json; leave the markdown file as the body.`,
    );
  }
  let inFence = false;
  const lines = markdown.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^#{1,6}(?![\s#])/.test(line)) {
      errors.push(
        `${file}:${i + 1} has an ATX heading with no space ("${line}"). dev.to emits ####title, which renders as literal text. Insert the space outside code fences only, so #include inside a fence stays untouched.`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("blog-content failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`blog-content: ok (${seen.size} posts)`);
