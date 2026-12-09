#!/usr/bin/env node
// Audit the Umami click tracking in the built site (run `pnpm build` first).
// Fails when:
//   - an <a> to /docs/<platform>/ or github.com has no data-track,
//   - a copy <button> has no data-track,
//   - any element uses data-umami-event (it would double count),
//   - a data-track value is not in the event taxonomy, or misses a required data-track-* key.
// Prints one row per event: elements and pages.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import process from "node:process";

const DIST = process.argv[2] ?? "dist";

const out = (text) => process.stdout.write(`${text}\n`);
const err = (text) => process.stderr.write(`${text}\n`);

/** Event name -> data-track-* keys that must be present. Keep in sync with analytics.ts. */
const EVENTS = {
  sdk_platform_click: ["platform", "location"],
  docs_cta_click: ["section", "target"],
  feature_docs_click: ["feature", "group"],
  nav_click: ["target", "location"],
  github_click: ["repo", "location"],
  deploy_cloudflare_click: ["location"],
  code_copy: ["block", "lang", "page-section"],
  agent_prompt_copy: ["block", "lang", "page-section"],
  skills_add_copy: ["block", "lang", "page-section"],
  skill_md_click: [],
  docs_markdown_click: [],
  llms_txt_click: [],
  contract_click: [],
  changelog_click: ["location"],
  changelog_filter: ["component"],
  feed_click: ["location"],
  screenshot_zoom: ["step"],
  theme_toggle: [],
};

/** Events that the element's own script fires after success. They must opt out of the click listener. */
const MANUAL_EVENTS = {
  code_copy: /^data-copy-(code|target)$/,
  agent_prompt_copy: /^data-copy-(code|target)$/,
  skills_add_copy: /^data-copy-(code|target)$/,
  theme_toggle: /^data-theme-toggle$/,
};

const PLATFORM_PATH = /^\/docs\/(ios|android|flutter|react-native)\/?$/;
const COPY_BUTTON = /\b(data-copy-code|data-copy-target)\b/;
const TAG =
  /<([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/g;
const ATTR = /([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

function htmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...htmlFiles(path));
    } else if (entry.endsWith(".html")) {
      files.push(path);
    }
  }
  return files;
}

function parseAttrs(source) {
  const attrs = new Map();
  for (const match of source.matchAll(ATTR)) {
    attrs.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

function linkKind(href) {
  if (/^https?:\/\/github\.com(\/|$)/.test(href)) {
    return "github.com link";
  }
  const path = href.split(/[?#]/)[0];
  return PLATFORM_PATH.test(path) ? "docs platform link" : null;
}

let files;
try {
  files = htmlFiles(DIST);
} catch {
  err(`audit-tracking: cannot read ${DIST}. Run "pnpm build" first.`);
  process.exit(1);
}
if (files.length === 0) {
  err(`audit-tracking: no HTML files in ${DIST}.`);
  process.exit(1);
}

const failures = [];
const stats = new Map();

for (const file of files.sort()) {
  const page = `/${relative(DIST, file).replace(/index\.html$/, "")}`;
  const html = readFileSync(file, "utf8").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "");
  for (const [, tag, rawAttrs] of html.matchAll(TAG)) {
    const name = tag.toLowerCase();
    const attrs = parseAttrs(rawAttrs);
    const where = `${page} <${name}>`;

    if (
      attrs.has("data-umami-event") ||
      [...attrs.keys()].some((k) => k.startsWith("data-umami-event"))
    ) {
      failures.push(`${where}: uses data-umami-event (use data-track)`);
    }

    const event = attrs.get("data-track");
    if (event !== undefined) {
      const row = stats.get(event) ?? { elements: 0, pages: new Set() };
      row.elements += 1;
      row.pages.add(page);
      stats.set(event, row);
      const required = EVENTS[event];
      if (required === undefined) {
        failures.push(`${where}: unknown event "${event}"`);
      } else {
        for (const key of required) {
          if (!attrs.get(`data-track-${key}`)) {
            failures.push(`${where}: event "${event}" misses data-track-${key}`);
          }
        }
      }
      const handler = MANUAL_EVENTS[event];
      if (handler) {
        if (attrs.get("data-track-when") !== "manual") {
          failures.push(`${where}: "${event}" needs data-track-when="manual" or it fires twice`);
        }
        if (![...attrs.keys()].some((k) => handler.test(k))) {
          failures.push(`${where}: "${event}" has no handler attribute (${handler})`);
        }
      } else if (attrs.get("data-track-when") === "manual") {
        failures.push(`${where}: "${event}" is manual but no script fires it`);
      }
      if (event.length > 50) {
        failures.push(`${where}: event name "${event}" is longer than 50 characters`);
      }
    }

    if (name === "a" && attrs.has("href")) {
      const kind = linkKind(attrs.get("href"));
      if (kind && event === undefined) {
        failures.push(`${where}: ${kind} without data-track: ${attrs.get("href")}`);
      }
    }
    if (
      name === "button" &&
      [...attrs.keys()].some((k) => COPY_BUTTON.test(k)) &&
      event === undefined
    ) {
      failures.push(`${where}: copy button without data-track`);
    }
  }
}

const rows = [...stats.entries()].sort(([a], [b]) => a.localeCompare(b));
const width = Math.max(5, ...rows.map(([event]) => event.length));
out(`${"event".padEnd(width)}  elements  pages`);
out(`${"-".repeat(width)}  --------  -----`);
for (const [event, row] of rows) {
  out(
    `${event.padEnd(width)}  ${String(row.elements).padStart(8)}  ${String(row.pages.size).padStart(5)}`,
  );
}
out(`\nScanned ${files.length} HTML files, ${rows.length} events.`);

if (failures.length > 0) {
  err(`\nFAIL: ${failures.length} tracking problem(s):`);
  for (const failure of failures) {
    err(`  - ${failure}`);
  }
  process.exit(1);
}
out("PASS: every platform link, GitHub link, and copy button has data-track.");
