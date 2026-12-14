import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const allDeps = {
  ...pkg.dependencies,
  ...pkg.devDependencies,
  ...pkg.optionalDependencies,
};

if (pkg.name === "rest-express") {
  errors.push(
    "package.json name is still rest-express, the Replit Express template. Rename it to mysite.",
  );
}

const nodeEngine = pkg.engines?.node ?? "";
if (!nodeEngine.includes("20.19")) {
  errors.push(
    "Set engines.node to >=20.19.0. Vite 7 does not run on older Node, and this repo had no engine pin.",
  );
}

const start = pkg.scripts?.start ?? "";
if (!/^vite preview\b/.test(start) || /dist\/index\.js/.test(start)) {
  errors.push(
    `npm start is "${start || "(missing)"}". Serve the static build with \`vite preview\`. There is no Express server, and \`vite build\` never emits dist/index.js.`,
  );
}

for (const scriptName of ["dev", "build", "start"]) {
  const script = pkg.scripts?.[scriptName] ?? "";
  if (/\bnpx\b/.test(script)) {
    errors.push(
      `npm run ${scriptName} uses npx ("${script}"). Call the local Vite binary so the script cannot download a different version than package.json.`,
    );
  }
}

const forbidden = [
  ["connect-pg-simple", "Postgres session store from the deleted Express server"],
  ["memorystore", "in-memory session store from the deleted Express server"],
  ["bufferutil", "optional websocket helper from the Express template"],
  ["@types/connect-pg-simple", "types for the deleted session store"],
  ["@types/express", "types for the deleted Express server"],
  ["@types/express-session", "types for the deleted Express server"],
  ["esbuild", "the deleted server bundle step; Vite brings its own esbuild"],
  ["tsx", "TypeScript runner for the deleted server"],
  ["@jridgewell/trace-mapping", "a template dependency that nothing imports"],
  ["@hookform/resolvers", "nothing imports it"],
  ["date-fns", "nothing imports it"],
  ["framer-motion", "nothing imports it"],
  ["next-themes", "theme state lives in client/src/components/ThemeProvider.tsx"],
  ["react-icons", "icons come from lucide-react"],
  ["tw-animate-css", "animations come from tailwindcss-animate, and nothing imports this package"],
  [
    "@tailwindcss/vite",
    "the Tailwind v4 Vite plugin. This site uses Tailwind v3 through postcss.config.js, and the v4 plugin pulls a vulnerable tar",
  ],
  [
    "@rollup/rollup-linux-x64-gnu",
    "an old pinned Rollup binary. Let Vite's own Rollup version float",
  ],
];

for (const [name, why] of forbidden) {
  if (Object.prototype.hasOwnProperty.call(allDeps, name)) {
    errors.push(`Remove dependency "${name}": ${why}.`);
  }
}

const tsconfig = JSON.parse(
  fs.readFileSync(path.join(root, "tsconfig.json"), "utf8"),
);
for (const pattern of tsconfig.include ?? []) {
  const dir = pattern.replace(/\/\*\*\/\*$/, "").replace(/\/\*$/, "");
  if (!fs.existsSync(path.join(root, dir))) {
    errors.push(
      `tsconfig.json includes "${pattern}" but ${dir}/ does not exist. This site only typechecks client/src.`,
    );
  }
}
if (tsconfig.compilerOptions?.paths?.["@shared/*"]) {
  errors.push(
    "Remove the @shared/* path from tsconfig.json. There is no shared/ directory.",
  );
}

const viteConfig = fs.readFileSync(path.join(root, "vite.config.ts"), "utf8");
for (const alias of ["@shared", "@assets"]) {
  if (viteConfig.includes(`"${alias}"`) || viteConfig.includes(`'${alias}'`)) {
    errors.push(
      `Remove the ${alias} alias from vite.config.ts. That directory is not part of this static site.`,
    );
  }
}

for (const file of walk(path.join(root, "client/src"))) {
  const text = fs.readFileSync(file, "utf8");
  if (
    text.includes("apiRequest") ||
    text.includes('credentials: "include"') ||
    text.includes("credentials: 'include'")
  ) {
    errors.push(
      `${path.relative(root, file)} sends credentialed API requests. This is a static site: delete apiRequest and getQueryFn, and load posts with getBlogPosts().`,
    );
  }
}

if (errors.length > 0) {
  console.error("no-phantom-server failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("no-phantom-server: ok");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else if (/\.(ts|tsx)$/.test(entry.name)) acc.push(fullPath);
  }
  return acc;
}
