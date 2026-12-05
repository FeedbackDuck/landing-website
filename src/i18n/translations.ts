export const TRANSLATIONS = {
  en: {
    siteName: "Feedback Duck",
    skipToContent: "Skip to content",
    navHome: "Home",
    navDocs: "Docs",
    navPrivacy: "Privacy",
    navContract: "Schema v1",
    navGithub: "GitHub",
    themeToggle: "Switch light or dark theme",
    footerTagline: "Open-source in-app feedback for iOS and Android, routed to GitHub issues.",
    footerLicense: "MIT License · Copyright (c) 2026 Eslam Hamouda",
    privacyUmamiClause:
      "This site uses self-hosted Umami analytics at u.eslamx7.com without cookies.",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you requested does not exist on feedbackduck.eslamx.com.",
    notFoundCta: "Back to home",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;
