import { spawnSync } from "node:child_process";

const result = spawnSync("npm", ["audit", "--audit-level=high"], {
  stdio: "inherit",
});

if (result.status !== 0) {
  console.error(
    "\nnpm-audit failed. Upgrade or remove the affected package. `npm audit` on this repo previously reported critical issues in tar (via the unused @tailwindcss/vite plugin), cross-spawn, and vite. Do not lower --audit-level to hide them.",
  );
  process.exit(result.status ?? 1);
}

console.log("npm-audit: ok");
