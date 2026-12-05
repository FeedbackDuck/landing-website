import { resolveUmamiWebsiteIdOrDefault, UMAMI_ENDPOINT } from "../domain/umami.ts";
import { CONTRACT_SCHEMA_PATH, REPO_LINKS, SITE_DOMAIN } from "./site-links.ts";

const umamiWebsiteId = resolveUmamiWebsiteIdOrDefault(import.meta.env.PUBLIC_UMAMI_WEBSITE_ID);

export const SITE_CONFIG = {
  productName: "Feedback Duck",
  domain: SITE_DOMAIN,
  license: "MIT",
  repos: REPO_LINKS,
  contractSchemaPath: CONTRACT_SCHEMA_PATH,
  umami: {
    scriptUrl: UMAMI_ENDPOINT,
    websiteId: umamiWebsiteId,
    dataDomains: SITE_DOMAIN,
  },
} as const;
