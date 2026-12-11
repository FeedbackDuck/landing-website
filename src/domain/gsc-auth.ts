import { createSign } from "node:crypto";

export const GSC_WEBMASTERS_SCOPE = "https://www.googleapis.com/auth/webmasters";
export const DEFAULT_GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token";

export interface ServiceAccountCredentials {
  readonly clientEmail: string;
  readonly privateKey: string;
  readonly tokenUri: string;
}

function encodeBase64Url(input: string | Buffer): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf.toString("base64url");
}

export function parseServiceAccountJson(raw: string): ServiceAccountCredentials {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  const clientEmail = typeof parsed.client_email === "string" ? parsed.client_email.trim() : "";
  const privateKey = typeof parsed.private_key === "string" ? parsed.private_key : "";
  const tokenUri =
    typeof parsed.token_uri === "string" && parsed.token_uri.trim().length > 0
      ? parsed.token_uri.trim()
      : DEFAULT_GOOGLE_TOKEN_URI;

  if (!clientEmail || !privateKey) {
    throw new Error("Service account JSON must include client_email and private_key.");
  }

  return { clientEmail, privateKey, tokenUri };
}

export function parseServiceAccountEnv(
  env: Readonly<Record<string, string | undefined>>,
): ServiceAccountCredentials | null {
  const b64 = env.GSC_SERVICE_ACCOUNT_JSON_BASE64?.trim();
  if (b64) {
    const decoded = Buffer.from(b64, "base64").toString("utf8");
    return parseServiceAccountJson(decoded);
  }
  const raw = env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (raw) {
    return parseServiceAccountJson(raw);
  }
  return null;
}

export function createServiceAccountJwt(
  credentials: ServiceAccountCredentials,
  scope = GSC_WEBMASTERS_SCOPE,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: credentials.clientEmail,
    scope,
    aud: credentials.tokenUri,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };

  const signingInput = `${encodeBase64Url(JSON.stringify(header))}.${encodeBase64Url(JSON.stringify(payload))}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(credentials.privateKey);
  return `${signingInput}.${encodeBase64Url(signature)}`;
}

export function buildGscSitemapEndpoint(property: string, sitemapUrl: string): string {
  return `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
}
