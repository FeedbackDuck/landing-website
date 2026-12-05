import { resolveUmamiWebsiteIdOrDefault, UMAMI_ENDPOINT } from "../domain/umami.ts";

const umamiWebsiteId = resolveUmamiWebsiteIdOrDefault(import.meta.env.PUBLIC_UMAMI_WEBSITE_ID);

export const SITE_CONFIG = {
  productName: "Feedback Duck",
  domain: "feedbackduck.eslamx.com",
  license: "MIT",
  repos: {
    worker: "https://github.com/FeedbackDuck/worker",
    sdk: "https://github.com/FeedbackDuck/sdk",
    web: "https://github.com/FeedbackDuck/landing-website",
    deployUrl: "https://deploy.workers.cloudflare.com/?url=https://github.com/FeedbackDuck/worker",
  },
  contractSchemaPath: "/contract/feedback.v1.schema.json",
  umami: {
    scriptUrl: UMAMI_ENDPOINT,
    websiteId: umamiWebsiteId,
    dataDomains: "feedbackduck.eslamx.com",
  },
} as const;
