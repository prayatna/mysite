import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const siteSrc = fs.readFileSync(path.join(root, "client/src/lib/site.ts"), "utf8");

function field(name) {
  const match = siteSrc.match(new RegExp(`${name}:\\s*"([^"]*)"`));
  if (!match) {
    errors.push(
      `client/src/lib/site.ts must set ${name} as a double-quoted string. Home, the footer, and the nav should import it instead of repeating URLs.`,
    );
    return "";
  }
  return match[1];
}

const email = field("email");
const github = field("github");
const linkedin = field("linkedin");

if (email === "praytana.student+mysite@gmail.com") {
  errors.push(
    'site.email is missing the "a" in Prayatna. Use prayatna.student+mysite@gmail.com.',
  );
}

function normalize(url) {
  return url.replace(/\/+$/, "");
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "public") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, acc);
    else if (/\.(ts|tsx|html)$/.test(entry.name)) acc.push(fullPath);
  }
  return acc;
}

const files = [
  ...walk(path.join(root, "client/src")),
  path.join(root, "client/index.html"),
].filter((file) => path.basename(file) !== "site.ts");

for (const file of files) {
  const relative = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");

  if (text.includes("Message sent!")) {
    errors.push(
      `${relative} tells the visitor their message was sent. This static site has no mail server. Open a mailto:${email || "site.email"} link from the contact form instead.`,
    );
  }

  if (/©\s*20\d{2}/.test(text)) {
    errors.push(
      `${relative} hardcodes a copyright year. Render it with new Date().getFullYear() so it cannot stay on 2024.`,
    );
  }

  if (/href=["']#(home|about|contact|blog)["']/.test(text)) {
    errors.push(
      `${relative} uses a bare #about/#contact/#home link. Those only work on the home page. Point them at /#about (and /#contact, /#home) so they work from /blog too.`,
    );
  }

  const urls = text.match(
    /https?:\/\/(?:www\.)?(?:github\.com|linkedin\.com|twitter\.com|x\.com)[^"'`\s)]*|mailto:[^"'`\s?)]+/g,
  ) ?? [];
  for (const url of urls) {
    if (url.startsWith("mailto:")) {
      const address = url.slice("mailto:".length);
      if (address !== email && address !== "${site.email}") {
        errors.push(
          `${relative} emails ${address}. Use site.email from client/src/lib/site.ts (${email}).`,
        );
      }
      continue;
    }
    const bare = normalize(url);
    if (/^https?:\/\/(?:www\.)?github\.com$/i.test(bare)) {
      errors.push(
        `${relative} links to the GitHub homepage (${url}). Use site.github (${github}).`,
      );
      continue;
    }
    if (/^https?:\/\/(?:www\.)?linkedin\.com$/i.test(bare)) {
      errors.push(
        `${relative} links to the LinkedIn homepage (${url}). Use site.linkedin (${linkedin}).`,
      );
      continue;
    }
    if (/^https?:\/\/(?:www\.)?(?:twitter|x)\.com$/i.test(bare)) {
      errors.push(
        `${relative} links to the Twitter/X homepage (${url}). There is no profile URL in client/src/lib/site.ts; remove the icon. Share buttons must use twitter.com/intent, not the homepage.`,
      );
      continue;
    }
    if (/github\.com/i.test(url) && normalize(url) !== normalize(github)) {
      errors.push(
        `${relative} links to ${url}. GitHub profile links must be site.github (${github}).`,
      );
    }
    if (/linkedin\.com/i.test(url) && !/\/sharing\//.test(url) && normalize(url) !== normalize(linkedin)) {
      errors.push(
        `${relative} links to ${url}. LinkedIn profile links must be site.linkedin (${linkedin}); share URLs may use /sharing/.`,
      );
    }
    if (/(?:twitter|x)\.com/i.test(url) && !/\/intent\//.test(url)) {
      errors.push(
        `${relative} links to ${url}. Remove placeholder Twitter profile links. A share button must use twitter.com/intent.`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("public-surface failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("public-surface: ok");
