import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const systemFonts = new Set(
  [
    "system-ui",
    "-apple-system",
    "blinkmacsystemfont",
    "segoe ui",
    "sans-serif",
    "serif",
    "monospace",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
    "georgia",
    "menlo",
    "arial",
    "helvetica",
  ].map((name) => name.toLowerCase()),
);

const html = fs.readFileSync(path.join(root, "client/index.html"), "utf8");
const cssFiles = walk(path.join(root, "client/src")).filter((file) =>
  file.endsWith(".css"),
);
const css = cssFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");
const sources = [
  ["client/index.html", html],
  ...cssFiles.map((file) => [path.relative(root, file), fs.readFileSync(file, "utf8")]),
];

const requested = [];
for (const [label, text] of sources) {
  const urls = text.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"' )]+/g) ?? [];
  for (const rawUrl of urls) {
    const url = new URL(rawUrl.replace(/&amp;/g, "&"));
    for (const value of url.searchParams.getAll("family")) {
      const family = value.split(":")[0].replace(/\+/g, " ");
      requested.push({ family, label });
    }
  }
}

const counts = new Map();
for (const { family } of requested) {
  counts.set(family, (counts.get(family) ?? 0) + 1);
}

const declared = new Set();
for (const line of css.split("\n")) {
  if (!/font/i.test(line) || /fonts\.googleapis\.com/.test(line)) continue;
  for (const match of line.matchAll(/['"]([A-Za-z][^'"]*)['"]/g)) {
    declared.add(match[1]);
  }
}

// Exactly these two families. Instrument Serif is the display face; Inter is body/UI.
const allowedWebFonts = new Set(["inter", "instrument serif"]);

function loadsOf(family) {
  let total = 0;
  for (const [name, count] of counts) {
    if (name.toLowerCase() === family.toLowerCase()) total += count;
  }
  return total;
}

for (const [family, count] of counts) {
  if (count > 1) {
    errors.push(
      `Google font "${family}" is requested ${count} times. Keep a single stylesheet link in client/index.html and do not also @import it from CSS.`,
    );
  }
  if (!allowedWebFonts.has(family.toLowerCase())) {
    errors.push(
      `Remove "${family}" from the Google Fonts stylesheet. This site loads exactly two web fonts: Inter and Instrument Serif.`,
    );
  } else if (![...declared].some((name) => name.toLowerCase() === family.toLowerCase())) {
    errors.push(
      `"${family}" is loaded from Google Fonts but is not declared in CSS. Declare it in client/src/index.css.`,
    );
  }
}

for (const family of declared) {
  if (systemFonts.has(family.toLowerCase())) continue;
  if (!allowedWebFonts.has(family.toLowerCase())) {
    errors.push(
      `"${family}" is set as a font in CSS. This site uses exactly Inter and Instrument Serif as web fonts.`,
    );
    continue;
  }
  const loads = loadsOf(family);
  if (loads !== 1) {
    errors.push(
      `"${family}" is set as a font in CSS but is loaded ${loads} time(s). Add one family=${family.replace(/ /g, "+")} request to the stylesheet link in client/index.html.`,
    );
  }
}

for (const family of allowedWebFonts) {
  const declaredOnce = [...declared].some((name) => name.toLowerCase() === family);
  if (!declaredOnce || loadsOf(family) !== 1) {
    errors.push(
      `Web font "${family}" must be declared in CSS and loaded once from client/index.html. This site uses exactly Inter and Instrument Serif.`,
    );
  }
}

if (errors.length > 0) {
  console.error("google-fonts failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("google-fonts: ok");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else acc.push(fullPath);
  }
  return acc;
}
