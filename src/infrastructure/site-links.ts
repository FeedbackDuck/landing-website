// Static site identity. This module has no import.meta.env access, so Node unit tests can load it.
export const SITE_DOMAIN = "feedbackduck.eslamx.com";
export const SITE_ORIGIN = `https://${SITE_DOMAIN}`;

export const REPO_LINKS = {
  worker: "https://github.com/FeedbackDuck/worker",
  sdk: "https://github.com/FeedbackDuck/sdk",
  web: "https://github.com/FeedbackDuck/landing-website",
  deployUrl: "https://deploy.workers.cloudflare.com/?url=https://github.com/FeedbackDuck/worker",
} as const;

export const CONTRACT_SCHEMA_PATH = "/contract/feedback.v1.schema.json";

/** The one SDK release the site documents. Update here and nowhere else. */
export const SDK_VERSION = "2.0.0";
export const SDK_TAG = `v${SDK_VERSION}`;
export const SDK_API_DOCS_URL = `${REPO_LINKS.sdk}/blob/${SDK_TAG}/docs/API.md`;
