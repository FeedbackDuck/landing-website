import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import {
  buildGscSitemapEndpoint,
  createServiceAccountJwt,
  DEFAULT_GOOGLE_TOKEN_URI,
  GSC_WEBMASTERS_SCOPE,
  parseServiceAccountEnv,
} from "./gsc-auth.ts";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

test("parseServiceAccountEnv decodes base64 service account JSON", () => {
  const raw = JSON.stringify({
    client_email: "seo-search-console@app-factory-ci.iam.gserviceaccount.com",
    private_key: privateKey,
    token_uri: DEFAULT_GOOGLE_TOKEN_URI,
  });
  const parsed = parseServiceAccountEnv({
    GSC_SERVICE_ACCOUNT_JSON_BASE64: Buffer.from(raw, "utf8").toString("base64"),
  });
  assert.ok(parsed);
  assert.equal(parsed.clientEmail, "seo-search-console@app-factory-ci.iam.gserviceaccount.com");
  assert.equal(parsed.tokenUri, DEFAULT_GOOGLE_TOKEN_URI);
});

test("parseServiceAccountEnv returns null when no credential env is set", () => {
  assert.equal(parseServiceAccountEnv({}), null);
});

test("createServiceAccountJwt emits a valid RS256 JWT with Search Console scope", () => {
  const now = 1_700_000_000;
  const jwt = createServiceAccountJwt(
    {
      clientEmail: "seo-search-console@app-factory-ci.iam.gserviceaccount.com",
      privateKey,
      tokenUri: DEFAULT_GOOGLE_TOKEN_URI,
    },
    GSC_WEBMASTERS_SCOPE,
    now,
  );
  const parts = jwt.split(".");
  assert.equal(parts.length, 3);

  const [headerB64, payloadB64, sigB64] = parts;
  assert.ok(headerB64 && payloadB64 && sigB64);

  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Record<
    string,
    unknown
  >;
  assert.equal(payload.iss, "seo-search-console@app-factory-ci.iam.gserviceaccount.com");
  assert.equal(payload.scope, GSC_WEBMASTERS_SCOPE);
  assert.equal(payload.aud, DEFAULT_GOOGLE_TOKEN_URI);
  assert.equal(payload.iat, now);
  assert.equal(payload.exp, now + 3600);

  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  assert.equal(verifier.verify(publicKey, Buffer.from(sigB64, "base64url")), true);
});

test("buildGscSitemapEndpoint encodes domain property and sitemap URL", () => {
  const endpoint = buildGscSitemapEndpoint(
    "sc-domain:feedbackduck.eslamx.com",
    "https://feedbackduck.eslamx.com/sitemap-index.xml",
  );
  assert.equal(
    endpoint,
    "https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Afeedbackduck.eslamx.com/sitemaps/https%3A%2F%2Ffeedbackduck.eslamx.com%2Fsitemap-index.xml",
  );
});
