import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const sourceFiles = walk(path.join(root, "client/src")).filter((file) =>
  /\.(ts|tsx)$/.test(file),
);

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);
  if (/from\s+["']rehype-highlight["']/.test(text)) {
    errors.push(
      `${relative} imports rehype-highlight. That package pulls lowlight's common grammar set into the client bundle. Highlight with rehypeHighlightPosts() from client/src/lib/highlight.ts, which registers only the languages the posts use.`,
    );
  }
  if (/from\s+["']lowlight["']/.test(text) && /\{[^}]*\b(common|all)\b/.test(text)) {
    errors.push(
      `${relative} imports lowlight's common or all grammars. Register specific highlight.js/lib/languages/* modules in client/src/lib/highlight.ts instead.`,
    );
  }
  for (const match of text.matchAll(
    /from\s+["'](highlight\.js(?:\/[^"']*)?)["']/g,
  )) {
    const spec = match[1];
    const allowed =
      spec.startsWith("highlight.js/lib/languages/") ||
      spec.startsWith("highlight.js/lib/core") ||
      spec.startsWith("highlight.js/styles/");
    if (!allowed) {
      errors.push(
        `${relative} imports "${spec}". Import highlight.js/lib/languages/<name> only. The package root bundles every language.`,
      );
    }
  }
}

const highlighter = fs.readFileSync(
  path.join(root, "client/src/lib/highlight.ts"),
  "utf8",
);
const registered = new Set();
const registerCall = highlighter.match(/lowlight\.register\(\{([^}]+)\}\)/);
if (registerCall) {
  for (const name of registerCall[1].matchAll(/([A-Za-z0-9_]+)/g)) {
    registered.add(name[1]);
  }
}
const aliasCall = highlighter.match(/lowlight\.registerAlias\(\{([\s\S]*?)\}\)/);
if (aliasCall) {
  for (const alias of aliasCall[1].matchAll(/["']([A-Za-z0-9_-]+)["']/g)) {
    registered.add(alias[1]);
  }
}

const blogDir = path.join(root, "client/public/blog");
for (const file of fs.readdirSync(blogDir)) {
  if (!file.endsWith(".md")) continue;
  const markdown = fs.readFileSync(path.join(blogDir, file), "utf8");
  for (const match of markdown.matchAll(/^```(\S+)/gm)) {
    const lang = match[1];
    if (!registered.has(lang)) {
      errors.push(
        `${file} fences code as \`\`\`${lang}, which is not registered in client/src/lib/highlight.ts. Add that language (or an alias such as terminal → bash). Do not switch back to rehype-highlight's full common set.`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("highlight-languages failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `highlight-languages: ok (${[...registered].sort().join(", ")})`,
);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else acc.push(fullPath);
  }
  return acc;
}
