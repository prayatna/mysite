import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "client/public/blog/index.json"), "utf8"),
);
const slugs = manifest.map((post) => post.slug);

const bannedNames = ["BLOG_ICONS", "BLOG_GRADIENTS", "getIconForSlug", "getGradientForSlug"];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else if (/\.(ts|tsx)$/.test(entry.name)) acc.push(fullPath);
  }
  return acc;
}

for (const file of walk(path.join(root, "client/src"))) {
  const relative = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  if (relative !== "client/src/lib/blogVisual.ts") {
    for (const name of bannedNames) {
      if (text.includes(name)) {
        errors.push(
          `${relative} defines ${name}. BlogList used to pick icons with slug.includes("react" | "microservices" | "performance"), and none of the real posts match, so every card fell through to the same icon. Use blogVisual(index) from client/src/lib/blogVisual.ts.`,
        );
      }
    }
  }

  for (const match of text.matchAll(/slug\.includes\(\s*["']([^"']+)["']\s*\)/g)) {
    const needle = match[1];
    if (!slugs.some((slug) => slug.includes(needle))) {
      errors.push(
        `${relative} checks slug.includes("${needle}"), which matches no slug in client/public/blog/index.json. Cycle card visuals with blogVisual(index) instead of matching template slugs.`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("blog-visuals failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("blog-visuals: ok");
