// Static site identity. This module has no import.meta.env access, so Node unit tests can load it.
export const SITE_DOMAIN = "feedbackduck.eslamx.com";
export const SITE_ORIGIN = `https://${SITE_DOMAIN}`;

export const REPO_LINKS = {
  org: "https://github.com/FeedbackDuck",
  worker: "https://github.com/FeedbackDuck/worker",
  sdk: "https://github.com/FeedbackDuck/sdk",
  web: "https://github.com/FeedbackDuck/landing-website",
  deployUrl: "https://deploy.workers.cloudflare.com/?url=https://github.com/FeedbackDuck/worker",
} as const;

export const CONTRACT_SCHEMA_PATH = "/contract/feedback.v2.schema.json";
export const UPLOADS_SCHEMA_PATH = "/contract/uploads.v2.schema.json";

/** The one SDK release the site documents. Update here and nowhere else. */
export const SDK_VERSION = "3.2.0";
export const SDK_TAG = `v${SDK_VERSION}`;
export const SDK_API_DOCS_URL = `${REPO_LINKS.sdk}/blob/${SDK_TAG}/docs/API.md`;

/** The Worker release the site documents. SDK 3.2.0 needs Worker 4.0.0 or later. */
export const WORKER_VERSION = "4.0.2";
export const WORKER_TAG = `v${WORKER_VERSION}`;
export const WORKER_MIN_FOR_SDK = "4.0.0";

/** Source file of a page in the website repository, for "Edit this page" links. */
export function editUrl(path: string): string {
  return `${REPO_LINKS.web}/edit/main/${path}`;
}
