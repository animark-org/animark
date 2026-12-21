#!/usr/bin/env node
// Generates examples/**/*.animark and examples/README.md from the built-in
// English examples of the Animark Studio (animark-web, read-only).
//
//   node scripts/sync-examples.mjs --write      regenerate the files
//   node scripts/sync-examples.mjs --check      fail if the files differ from what --write would produce
//   node scripts/sync-examples.mjs --validate   also send every example to the public validate_dsl (style: true)
//
// animark-web is read from ../animark-web; set ANIMARK_WEB_DIR to override.
// Needs Node.js 22.18 or newer (it imports the TypeScript source directly).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = resolve(process.env.ANIMARK_WEB_DIR ?? join(root, "..", "animark-web"));
const SOURCE = "src/features/studio/lib/examples.en.ts";
const ENDPOINT = process.env.ANIMARK_API_URL ?? "https://www.animark.org/api/mcp";

// file (relative to examples/) -> key in EXAMPLE_DSL_EN, category, preview image name
const EXAMPLES = [
  { file: "architecture/architecture.animark", key: "architecture", category: "Architecture", image: "architecture" },
  { file: "architecture/c4.animark", key: "c4", category: "Architecture", image: "c4" },
  { file: "architecture/blast-radius.animark", key: "blastradius", category: "Architecture", image: "blast-radius" },
  { file: "workflows/flowchart.animark", key: "flowchart", category: "Workflows", image: "flowchart" },
  { file: "workflows/sequence.animark", key: "sequence", category: "Workflows", image: "sequence" },
  { file: "workflows/state.animark", key: "state", category: "Workflows", image: "state" },
  { file: "planning-and-data/gantt.animark", key: "gantt", category: "Planning and data", image: "gantt" },
  { file: "planning-and-data/fishbone.animark", key: "fishbone", category: "Planning and data", image: "fishbone" },
  { file: "planning-and-data/lineage.animark", key: "lineage", category: "Planning and data", image: "lineage" },
  { file: "planning-and-data/er-model.animark", key: "er", category: "Planning and data", image: "er-model" },
];

// The templates name two real payment companies. The examples are fictional,
// so they are replaced here (only in the keys listed). Every entry must match
// exactly `count` times, otherwise the script stops: a changed template must
// be looked at by a person.
const REPLACEMENTS = {
  c4: [
    { from: "Stripe / PayPal Gateway", to: "Payment Gateway", count: 1 },
    { from: "handed to Stripe", to: "handed to the payment gateway", count: 1 },
    { from: "hand off to Stripe.", to: "hand off to the payment gateway.", count: 1 },
  ],
  gantt: [{ from: "Stripe/PayPal Gateway Integration", to: "Payment Gateway Integration", count: 1 }],
};
const FORBIDDEN = /stripe|paypal/i;

// Files that embed the shortest example between markers:
//   <!-- example:sequence:start --> ... <!-- example:sequence:end -->
const EMBED_KEY = "sequence";
const EMBED_FILES = ["README.md", "README.zh-CN.md", "docs/quickstart.md"];
const COMMIT_LINE = /^Generated from animark-web commit `[0-9a-f]+`\.$/m;

function git(...args) {
  return execFileSync("git", ["-C", webDir, ...args], { encoding: "utf8" }).trim();
}

function countOf(text, needle) {
  return text.split(needle).length - 1;
}

async function loadSource() {
  if (!existsSync(join(webDir, SOURCE))) {
    throw new Error(`animark-web not found at ${webDir} (set ANIMARK_WEB_DIR)`);
  }
  const mod = await import(pathToFileURL(join(webDir, SOURCE)).href);
  return mod.EXAMPLE_DSL_EN;
}

function applyReplacements(key, dsl) {
  let out = dsl;
  for (const { from, to, count } of REPLACEMENTS[key] ?? []) {
    const n = countOf(out, from);
    if (n !== count) throw new Error(`${key}: expected ${count} x "${from}", found ${n}. The template changed.`);
    out = out.split(from).join(to);
  }
  return out;
}

function titleOf(dsl) {
  const m = dsl.match(/^title\s+(.+)$/m);
  if (!m) throw new Error("example without a title line");
  return m[1].trim();
}

function renderReadme(items, sha) {
  const rows = items.map(({ file, category, image, dsl }) => {
    const type = dsl.split("\n", 1)[0].trim();
    const name = file.split("/").pop();
    const alt = `${titleOf(dsl)} preview`;
    const preview = `[<img src="../assets/examples/${image}.png" width="180" alt="${alt}">](${file})`;
    return `| ${category} | [${name}](${file}) | \`${type}\` | ${titleOf(dsl)} | ${preview} |`;
  });
  return `# Examples

Open a file, copy its content and paste it into [Animark Studio](https://www.animark.org/studio), or preview it with the [VS Code extension](../integrations/vscode/README.md). More diagrams, with an interactive preview, are in the [template gallery](https://www.animark.org/templates).

| Category | File | Diagram type | Title | Preview |
|---|---|---|---|---|
${rows.join("\n")}

These files are generated from the built-in examples of Animark Studio, so they are exactly what Studio shows. Do not edit them by hand; see "Regenerating" below. All names and figures in these examples are fictional.

## Regenerating

Generated from animark-web commit \`${sha}\`.

\`\`\`bash
node scripts/sync-examples.mjs --write      # regenerate files and this table
node scripts/sync-examples.mjs --check      # fail if they are out of date
node scripts/sync-examples.mjs --validate   # also send each file to validate_dsl with style: true
\`\`\`

The script reads \`../animark-web\` (override with \`ANIMARK_WEB_DIR\`) and needs Node.js 22.18 or newer. Preview images in \`assets/examples/\` are rendered separately from these files with the \`paper\` theme and semantic colours.
`;
}

async function build() {
  const source = await loadSource();
  const status = git("status", "--porcelain", "--", SOURCE);
  const sha = git("rev-parse", "--short=8", "HEAD");
  const items = EXAMPLES.map((e) => {
    const raw = source[e.key];
    if (typeof raw !== "string") throw new Error(`key "${e.key}" missing in ${SOURCE}`);
    const dsl = applyReplacements(e.key, raw);
    if (FORBIDDEN.test(dsl)) throw new Error(`${e.key}: a real company name is still present`);
    return { ...e, dsl };
  });
  const files = new Map(items.map((i) => [`examples/${i.file}`, `${i.dsl}\n`]));
  files.set("examples/README.md", renderReadme(items, sha));
  const embedded = items.find((i) => i.key === EMBED_KEY).dsl;
  const re = new RegExp(`(<!-- example:${EMBED_KEY}:start -->)[\\s\\S]*?(<!-- example:${EMBED_KEY}:end -->)`);
  for (const rel of EMBED_FILES) {
    const path = join(root, rel);
    const text = readFileSync(path, "utf8");
    if (!re.test(text)) throw new Error(`${rel}: example:${EMBED_KEY} markers missing`);
    files.set(rel, text.replace(re, (_, a, b) => a + "\n```animark\n" + embedded + "\n```\n" + b));
  }
  return { files, sha, dirty: status !== "", items };
}

async function validate(items) {
  let failed = 0;
  for (const [i, { file, dsl }] of items.entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1600));
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: i + 1,
        method: "tools/call",
        params: { name: "validate_dsl", arguments: { dsl, style: true } },
      }),
    });
    const body = await res.json();
    const text = body.result?.content?.map((c) => c.text).join("\n") ?? JSON.stringify(body);
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      result = null;
    }
    const issues = result ? [...(result.errors ?? []), ...(result.warnings ?? [])] : null;
    const ok = result?.valid === true && issues.length === 0;
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${file}${ok ? "" : `\n${text.slice(0, 800)}`}`);
  }
  return failed;
}

const mode = process.argv[2];
if (!["--write", "--check", "--validate"].includes(mode)) {
  console.error("usage: node scripts/sync-examples.mjs --write | --check | --validate");
  process.exit(2);
}

const { files, sha, dirty, items } = await build();

if (mode === "--write") {
  if (dirty) throw new Error(`${SOURCE} has uncommitted changes in animark-web; refusing to record commit ${sha}`);
  for (const [rel, content] of files) {
    const target = join(root, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`wrote ${files.size} files from animark-web ${sha}`);
} else if (mode === "--check") {
  const stale = [];
  for (const [rel, content] of files) {
    const target = join(root, rel);
    const current = existsSync(target) ? readFileSync(target, "utf8") : null;
    // the commit line may differ when animark-web moved on without touching the examples
    const norm = (s) => s?.replace(COMMIT_LINE, "Generated from animark-web commit `-`.");
    if (norm(current) !== norm(content)) stale.push(rel);
  }
  if (stale.length) {
    console.error(`out of date (run --write):\n  ${stale.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`up to date: ${files.size} files match animark-web ${sha}${dirty ? " (+ uncommitted changes there)" : ""}`);
} else {
  process.exit((await validate(items)) === 0 ? 0 : 1);
}
