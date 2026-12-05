import { resolveUmamiWebsiteIdOrDefault, UMAMI_ENDPOINT } from "../domain/umami.ts";
// Keep domain and dataDomains as string literals: scripts/verify_umami.py reads them from this file.
import { CONTRACT_SCHEMA_PATH, REPO_LINKS } from "./site-links.ts";

const umamiWebsiteId = resolveUmamiWebsiteIdOrDefault(import.meta.env.PUBLIC_UMAMI_WEBSITE_ID);

export const SITE_CONFIG = {
  productName: "Feedback Duck",
  domain: "feedbackduck.eslamx.com",
  license: "MIT",
  repos: REPO_LINKS,
  contractSchemaPath: CONTRACT_SCHEMA_PATH,
  umami: {
    scriptUrl: UMAMI_ENDPOINT,
    websiteId: umamiWebsiteId,
    dataDomains: "feedbackduck.eslamx.com",
  },
} as const;
