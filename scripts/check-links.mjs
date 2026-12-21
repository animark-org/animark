#!/usr/bin/env node
// Checks that relative links and images in the repository's Markdown files point to files that exist.
// External links (http, https, mailto) and pure #anchors are not checked: no network access.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules"]);

function* markdownFiles(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* markdownFiles(full);
    else if (name.endsWith(".md")) yield full;
  }
}

const problems = [];
let checked = 0;
for (const file of markdownFiles(root)) {
  // drop fenced code blocks so that code samples are not parsed as links
  const text = readFileSync(file, "utf8").replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  const targets = [
    ...[...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]),
    ...[...text.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const raw of targets) {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw)) continue;
    const path = decodeURIComponent(raw.split("#")[0].split("?")[0]);
    if (!path) continue;
    checked++;
    const target = path.startsWith("/") ? join(root, path) : resolve(dirname(file), path);
    if (!existsSync(target)) problems.push(`${file.slice(root.length + 1)}: ${raw}`);
  }
}

if (problems.length) {
  console.error(`broken relative links:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`ok: ${checked} relative links`);
