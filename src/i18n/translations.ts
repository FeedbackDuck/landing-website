export const TRANSLATIONS = {
  en: {
    siteName: "Feedback Duck",
    skipToContent: "Skip to content",
    navHome: "Overview",
    navDocs: "Docs",
    navPrivacy: "Privacy",
    navContract: "Schema v1",
    themeToggle: "Switch light or dark theme",
    heroBadge: "MIT Open Source · Self-Hosted",
    heroTitle: "Feedback Duck",
    heroSubtitle: "Turn in-app feedback into GitHub issues from your own Cloudflare Worker.",
    heroPendingNote:
      "Site bootstrap is ready. Full pages open after the Design and Taste Gate passes.",
    ctaWorkerRepo: "Worker repository",
    ctaSdkRepo: "SDK repository",
    ctaSchema: "View v1 JSON schema",
    footerTagline: "Open-source in-app feedback for iOS and Android, routed to GitHub issues.",
    footerLinksHeading: "Project",
    footerLegalHeading: "Compliance",
    footerLicense: "MIT License",
    privacyUmamiClause:
      "This site uses self-hosted Umami analytics at u.eslamx7.com without cookies, cross-site tracking, or personal identifiers.",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you requested does not exist on feedbackduck.eslamx.com.",
    notFoundCta: "Back to home",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;
