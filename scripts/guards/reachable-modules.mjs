import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcDir = path.join(root, "client/src");
const entry = path.join(srcDir, "main.tsx");
const extensions = [".tsx", ".ts", ".jsx", ".js", ".css"];
const errors = [];

const reachable = new Set();
walkImports(entry, reachable);

const sourceFiles = [];
collectFiles(srcDir, sourceFiles);
const unreachable = sourceFiles.filter((file) => !reachable.has(file));
for (const file of unreachable) {
  errors.push(
    `${path.relative(root, file)} is not imported from client/src/main.tsx. Delete it. Do not leave unused shadcn components under client/src/components/ui.`,
  );
}

const importedPackages = new Set();
const filesToScan = [
  ...reachable,
  path.join(root, "tailwind.config.ts"),
  path.join(root, "postcss.config.js"),
  path.join(root, "vite.config.ts"),
];
for (const file of filesToScan) {
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, "utf8");
  const packagePattern =
    /(?:from|import)\s*\(?\s*["']([^"']+)["']|require\(\s*["']([^"']+)["']\s*\)|@plugin\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = packagePattern.exec(text))) {
    const spec = match[1] || match[2] || match[3];
    if (!spec || spec.startsWith(".") || spec.startsWith("@/")) continue;
    importedPackages.add(
      spec.startsWith("@")
        ? spec.split("/").slice(0, 2).join("/")
        : spec.split("/")[0],
    );
  }
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
for (const name of Object.keys(pkg.dependencies ?? {})) {
  if (!importedPackages.has(name)) {
    errors.push(
      `Dependency "${name}" is not imported by any module reachable from client/src/main.tsx. Remove it from package.json.`,
    );
  }
}

if (errors.length > 0) {
  console.error("reachable-modules failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`reachable-modules: ok (${reachable.size} modules)`);

function walkImports(file, seen) {
  const resolved = resolveExisting(file);
  if (!resolved || seen.has(resolved)) return;
  seen.add(resolved);
  const text = fs.readFileSync(resolved, "utf8");
  const pattern =
    /from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|import\s+["']([^"']+)["']/g;
  let match;
  while ((match = pattern.exec(text))) {
    const spec = match[1] || match[2] || match[3];
    const next = resolveImport(resolved, spec);
    if (next) walkImports(next, seen);
  }
}

function resolveImport(fromFile, spec) {
  if (spec.startsWith("@/")) {
    return resolveExisting(path.join(srcDir, spec.slice(2)));
  }
  if (spec.startsWith(".")) {
    return resolveExisting(path.resolve(path.dirname(fromFile), spec));
  }
  return null;
}

function resolveExisting(base) {
  const candidates = [
    base,
    ...extensions.map((ext) => base + ext),
    ...extensions.map((ext) => path.join(base, "index" + ext)),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function collectFiles(dir, acc) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(fullPath, acc);
    else if (extensions.some((ext) => entry.name.endsWith(ext))) acc.push(fullPath);
  }
}
