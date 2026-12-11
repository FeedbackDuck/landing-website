import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildGscSitemapEndpoint,
  createServiceAccountJwt,
  GSC_WEBMASTERS_SCOPE,
  parseServiceAccountEnv,
} from "../src/domain/gsc-auth.ts";
import { parseIndexNowKey } from "../src/domain/indexnow.ts";

const DIST_DIR = "dist";
const HOST = "feedbackduck.eslamx.com";
const SITE_ORIGIN = `https://${HOST}`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap-index.xml`;
const GSC_PROPERTY = `sc-domain:${HOST}`;

const dryRun = process.argv.includes("--dry-run");

function collectSitemapUrls() {
  const indexPath = join(DIST_DIR, "sitemap-index.xml");
  if (!existsSync(indexPath)) {
    throw new Error("dist/sitemap-index.xml not found. Run pnpm build first.");
  }
  const indexXml = readFileSync(indexPath, "utf8");
  const childLocs = [...indexXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const urls = [];
  for (const childUrl of childLocs) {
    const pathname = new URL(childUrl).pathname;
    const childFile = join(DIST_DIR, pathname.slice(1));
    if (!existsSync(childFile)) continue;
    const childXml = readFileSync(childFile, "utf8");
    for (const match of childXml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      if (match[1]) urls.push(match[1]);
    }
  }
  return [...new Set(urls)];
}

function verifyIndexNowKeyFile(indexNowKey) {
  const keyFile = join(DIST_DIR, `${indexNowKey}.txt`);
  if (!existsSync(keyFile)) {
    throw new Error(`Missing build-injected IndexNow key file at ${keyFile}`);
  }
  const content = readFileSync(keyFile, "utf8").trim();
  if (content !== indexNowKey) {
    throw new Error(`IndexNow key file content mismatch in ${keyFile}`);
  }
}

async function submitIndexNowIfConfigured(urlList) {
  let indexNowKey = null;
  try {
    indexNowKey = parseIndexNowKey(process.env);
  } catch (error) {
    process.stderr.write(
      `[seo:notify] WARN invalid INDEXNOW_KEY (deploy already succeeded): ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return;
  }

  if (!indexNowKey) {
    process.stdout.write(
      "[seo:notify] IndexNow skipped (set INDEXNOW_KEY via `factory secrets exec feedback-duck/web -- pnpm run deploy`)\n",
    );
    return;
  }

  verifyIndexNowKeyFile(indexNowKey);

  const payload = {
    host: HOST,
    key: indexNowKey,
    keyLocation: `${SITE_ORIGIN}/${indexNowKey}.txt`,
    urlList,
  };

  if (dryRun) {
    process.stdout.write(
      `[seo:notify] DRY-RUN IndexNow payload (${urlList.length} URLs) -> ${INDEXNOW_ENDPOINT}\n`,
    );
    return;
  }

  let response;
  try {
    response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    process.stderr.write(
      `[seo:notify] WARN IndexNow network error (deploy already succeeded): ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return;
  }

  if (response.status === 200 || response.status === 202) {
    process.stdout.write(
      `[seo:notify] IndexNow accepted ${urlList.length} URLs (HTTP ${response.status})\n`,
    );
    return;
  }

  const text = await response.text().catch(() => "");
  process.stderr.write(
    `[seo:notify] WARN IndexNow returned HTTP ${response.status} (deploy already succeeded): ${text}\n`,
  );
}

async function exchangeServiceAccountToken(credentials) {
  const assertion = createServiceAccountJwt(credentials, GSC_WEBMASTERS_SCOPE);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });
  const response = await fetch(credentials.tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Google OAuth token exchange returned HTTP ${response.status}: ${text}`);
  }
  const data = await response.json();
  if (!data || typeof data.access_token !== "string" || !data.access_token) {
    throw new Error("Google OAuth token exchange returned no access_token.");
  }
  return data.access_token;
}

async function submitGscSitemapIfConfigured() {
  const directToken = process.env.GSC_ACCESS_TOKEN?.trim();
  let serviceAccount = null;
  if (!directToken) {
    try {
      serviceAccount = parseServiceAccountEnv(process.env);
    } catch (error) {
      process.stderr.write(
        `[seo:notify] WARN invalid GSC service account config (deploy already succeeded): ${error instanceof Error ? error.message : String(error)}\n`,
      );
      return;
    }
  }

  if (!directToken && !serviceAccount) {
    process.stdout.write(
      "[seo:notify] GSC API skipped (set GSC_SERVICE_ACCOUNT_JSON_BASE64 via `factory secrets exec feedback-duck/web -- pnpm run deploy` or GSC_ACCESS_TOKEN)\n",
    );
    return;
  }

  const endpoint = buildGscSitemapEndpoint(GSC_PROPERTY, SITEMAP_URL);
  if (dryRun) {
    const mode = directToken ? "bearer token" : `service account ${serviceAccount.clientEmail}`;
    process.stdout.write(`[seo:notify] DRY-RUN GSC PUT (${mode}) -> ${endpoint}\n`);
    return;
  }

  let token = directToken;
  if (!token && serviceAccount) {
    try {
      token = await exchangeServiceAccountToken(serviceAccount);
    } catch (error) {
      process.stderr.write(
        `[seo:notify] WARN GSC OAuth error (deploy already succeeded): ${error instanceof Error ? error.message : String(error)}\n`,
      );
      return;
    }
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    process.stderr.write(
      `[seo:notify] WARN GSC API network error (deploy already succeeded): ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return;
  }
  if (response.ok) {
    process.stdout.write(`[seo:notify] GSC sitemap submitted (HTTP ${response.status})\n`);
    return;
  }
  const text = await response.text().catch(() => "");
  process.stderr.write(`[seo:notify] WARN GSC API returned HTTP ${response.status}: ${text}\n`);
}

const urls = collectSitemapUrls();
if (urls.length === 0) {
  throw new Error("No sitemap URLs found to submit.");
}

await submitIndexNowIfConfigured(urls);
await submitGscSitemapIfConfigured();
