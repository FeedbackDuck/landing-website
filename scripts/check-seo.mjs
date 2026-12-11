import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { findCommittedKeyFiles, parseIndexNowKey } from "../src/domain/indexnow.ts";

const DIST_DIR = "dist";
const PUBLIC_DIR = "public";
const SITE_ORIGIN = "https://feedbackduck.eslamx.com";
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const errors = [];

function fail(message) {
  errors.push(message);
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function htmlFileToRoute(filePath) {
  const rel = relative(DIST_DIR, filePath).replaceAll("\\", "/");
  if (rel === "index.html") return "/";
  if (rel === "404.html") return "/404.html";
  if (rel.endsWith("/index.html")) {
    return `/${rel.slice(0, -"/index.html".length)}/`;
  }
  return `/${rel}`;
}

function isErrorRoute(route) {
  return route === "/404.html" || route === "/404/";
}

function extractTagContent(html, regex) {
  const match = regex.exec(html);
  return match?.[1]?.trim() ?? "";
}

function extractMetaContent(html, attrName, attrValue) {
  const tagRegex = new RegExp(`<meta\\b[^>]*${attrName}=["']${attrValue}["'][^>]*>`, "i");
  const tag = tagRegex.exec(html)?.[0];
  if (!tag) return "";
  const contentMatch = /\bcontent=["']([^"']*)["']/i.exec(tag);
  return contentMatch?.[1]?.trim() ?? "";
}

function resolveDistTarget(pathWithoutHash) {
  const clean = pathWithoutHash.split("?")[0];
  if (!clean.startsWith("/")) return null;
  if (clean === "/") return join(DIST_DIR, "index.html");
  if (clean.endsWith("/")) {
    return join(DIST_DIR, clean.slice(1), "index.html");
  }
  const direct = join(DIST_DIR, clean.slice(1));
  if (existsSync(direct) && statSync(direct).isFile()) {
    return direct;
  }
  const folderIndex = join(DIST_DIR, clean.slice(1), "index.html");
  if (existsSync(folderIndex) && statSync(folderIndex).isFile()) {
    return folderIndex;
  }
  return null;
}

if (!existsSync(DIST_DIR)) {
  process.stderr.write("[seo:check] dist/ directory does not exist. Run pnpm build first.\n");
  process.exit(1);
}

// 1. Check robots.txt
const robotsPath = join(DIST_DIR, "robots.txt");
if (!existsSync(robotsPath)) {
  fail("Missing dist/robots.txt");
} else {
  const robots = readFileSync(robotsPath, "utf8");
  const expectedSitemap = `Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`;
  if (!robots.includes(expectedSitemap)) {
    fail(`dist/robots.txt is missing "${expectedSitemap}"`);
  }
}

// 1b. Enforce secrets.no-keys-in-git and verify build-injected IndexNow key when configured
if (existsSync(PUBLIC_DIR)) {
  const committedKeys = findCommittedKeyFiles(readdirSync(PUBLIC_DIR));
  for (const keyFile of committedKeys) {
    fail(
      `Forbidden key file in public/: ${keyFile} (secrets.no-keys-in-git: inject INDEXNOW_KEY at build time instead)`,
    );
  }
}

let indexNowKey = null;
try {
  indexNowKey = parseIndexNowKey(process.env);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
if (indexNowKey) {
  const indexNowKeyPath = join(DIST_DIR, `${indexNowKey}.txt`);
  if (!existsSync(indexNowKeyPath)) {
    fail(`Missing build-injected IndexNow key file: ${indexNowKeyPath}`);
  } else if (readFileSync(indexNowKeyPath, "utf8").trim() !== indexNowKey) {
    fail(`IndexNow key file content does not match filename in ${indexNowKeyPath}`);
  }
}

// 2. Check sitemap-index.xml and child sitemaps
const sitemapIndexPath = join(DIST_DIR, "sitemap-index.xml");
const sitemapUrls = new Set();
if (!existsSync(sitemapIndexPath)) {
  fail("Missing dist/sitemap-index.xml");
} else {
  const indexXml = readFileSync(sitemapIndexPath, "utf8");
  const childLocs = [...indexXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (childLocs.length === 0) {
    fail("dist/sitemap-index.xml contains no child sitemaps");
  }
  for (const childUrl of childLocs) {
    const pathname = new URL(childUrl).pathname;
    const childFile = join(DIST_DIR, pathname.slice(1));
    if (!existsSync(childFile)) {
      fail(`Sitemap child file missing: ${childFile}`);
      continue;
    }
    const childXml = readFileSync(childFile, "utf8");
    for (const match of childXml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const loc = match[1];
      sitemapUrls.add(loc);
      const locPath = new URL(loc).pathname;
      if (/(^|\/)404(\.html)?\/?$/.test(locPath)) {
        fail(`Sitemap must exclude 404 route: ${loc}`);
      }
    }
  }
}

// 3. Inspect every built HTML page
const allFiles = walk(DIST_DIR);
const htmlFiles = allFiles.filter((file) => extname(file) === ".html");
const seenTitles = new Map();
const seenDescriptions = new Map();
let comparePageCount = 0;
let guidePageCount = 0;
let useCasePageCount = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const route = htmlFileToRoute(file);
  const fullUrl = new URL(route, SITE_ORIGIN).toString();
  const errorPage = isErrorRoute(route);
  const isComparePage = route.startsWith("/compare/") && route !== "/compare/";
  const isGuidePage = route.startsWith("/guides/") && route !== "/guides/";
  const isUseCasePage = route.startsWith("/use-cases/") && route !== "/use-cases/";
  const isContentArticle = isComparePage || isGuidePage || isUseCasePage;

  if (isComparePage) comparePageCount += 1;
  if (isGuidePage) guidePageCount += 1;
  if (isUseCasePage) useCasePageCount += 1;

  if (!errorPage && !sitemapUrls.has(fullUrl)) {
    fail(`Public route missing from sitemap: ${fullUrl}`);
  }

  // Unique title and description on non-error pages
  const title = extractTagContent(html, /<title>([\s\S]*?)<\/title>/i);
  const description = extractMetaContent(html, "name", "description");
  if (!title) {
    fail(`Missing <title> on ${route}`);
  } else if (!errorPage) {
    const previous = seenTitles.get(title);
    if (previous) {
      fail(`Duplicate <title> "${title}" on ${route} and ${previous}`);
    } else {
      seenTitles.set(title, route);
    }
  }

  if (!description) {
    fail(`Missing meta description on ${route}`);
  } else if (!errorPage) {
    const previous = seenDescriptions.get(description);
    if (previous) {
      fail(`Duplicate meta description on ${route} and ${previous}`);
    } else {
      seenDescriptions.set(description, route);
    }
  }

  // Canonical link on non-error pages
  const canonicalMatch = /<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i.exec(
    html,
  );
  if (!errorPage && !canonicalMatch?.[1]) {
    fail(`Missing canonical link on ${route}`);
  }

  // Valid PNG og:image
  const ogImage = extractMetaContent(html, "property", "og:image");
  if (!ogImage.startsWith(`${SITE_ORIGIN}/`)) {
    fail(`og:image must be an absolute ${SITE_ORIGIN} URL on ${route}: got "${ogImage}"`);
  } else {
    const ogPath = new URL(ogImage).pathname;
    const ogFile = resolveDistTarget(ogPath);
    if (!ogFile) {
      fail(`og:image target missing in dist/ on ${route}: ${ogPath}`);
    } else if (ogPath.endsWith(".png")) {
      const header = readFileSync(ogFile).subarray(0, 8);
      if (!header.equals(PNG_MAGIC)) {
        fail(`og:image is not a valid PNG on ${route}: ${ogPath}`);
      }
    }
  }

  // English-only site: never emit hreflang
  const hreflangMatches = [
    ...html.matchAll(/<link\b[^>]*rel=["']alternate["'][^>]*hreflang=["']([^"']+)["'][^>]*>/gi),
  ];
  if (hreflangMatches.length > 0) {
    fail(`Unexpected hreflang on English-only route ${route}`);
  }

  // JSON-LD validation
  const ldBlocks = [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];
  const ldTypes = new Set();
  for (const block of ldBlocks) {
    try {
      const parsed = JSON.parse(block[1]);
      if (parsed && typeof parsed["@type"] === "string") {
        ldTypes.add(parsed["@type"]);
      }
    } catch (error) {
      fail(
        `Invalid JSON-LD on ${route}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  if (route === "/" && !ldTypes.has("SoftwareApplication")) {
    fail("Missing SoftwareApplication JSON-LD on /");
  }
  if (route === "/compare/" || route === "/guides/" || route === "/use-cases/") {
    if (!ldTypes.has("CollectionPage") || !ldTypes.has("BreadcrumbList")) {
      fail(`Missing CollectionPage or BreadcrumbList JSON-LD on ${route}`);
    }
  }
  if (isContentArticle) {
    if (!ldTypes.has("Article") || !ldTypes.has("BreadcrumbList")) {
      fail(`Missing Article or BreadcrumbList JSON-LD on ${route}`);
    }
    if (/[—–]/.test(html)) {
      fail(`Content page ${route} contains an em dash or en dash (ux.no-em-dashes)`);
    }
  }

  // Internal links and assets must resolve to built files in dist/
  const attrMatches = [...html.matchAll(/\b(?:href|src)=["'](\/[^"']*)["']/g)];
  for (const match of attrMatches) {
    const rawTarget = match[1];
    if (rawTarget.startsWith("//")) continue;
    const withoutHash = rawTarget.split("#")[0];
    if (!withoutHash) continue;
    const resolved = resolveDistTarget(withoutHash);
    if (!resolved) {
      fail(`Broken internal link or asset on ${route}: "${rawTarget}"`);
    }
  }
}

if (comparePageCount < 5) {
  fail(`Expected at least 5 compare pages, found ${comparePageCount}`);
}
if (guidePageCount < 5) {
  fail(`Expected at least 5 guide pages, found ${guidePageCount}`);
}
if (useCasePageCount < 2) {
  fail(`Expected at least 2 use-case pages, found ${useCasePageCount}`);
}

if (errors.length > 0) {
  process.stderr.write(`[seo:check] FAILED (${errors.length} issue(s)):\n`);
  for (const err of errors) {
    process.stderr.write(`  - ${err}\n`);
  }
  process.exit(1);
}

process.stdout.write(
  `[seo:check] PASSED (${htmlFiles.length} HTML pages, ${sitemapUrls.size} sitemap URLs, ${comparePageCount} compare(s), ${guidePageCount} guide(s), ${useCasePageCount} use-case(s))\n`,
);
