export const TRANSLATIONS = {
  en: {
    siteName: "Feedback Duck",
    skipToContent: "Skip to content",
    navHome: "Home",
    navDocs: "Docs",
    navGuides: "Guides",
    navCompare: "Compare",
    navUseCases: "Use cases",
    navPrivacy: "Privacy",
    navChangelog: "Changelog",
    navContract: "Schema v2",
    navGithub: "GitHub",
    themeToggle: "Switch light or dark theme",
    footerTagline:
      "Open-source in-app feedback for iOS, Android, Flutter, and React Native. Every report lands as a GitHub issue in your own repository.",
    footerLicense: "MIT licensed",
    footerSdkHeading: "SDK guides",
    footerProjectHeading: "Project",
    footerCodeHeading: "Source code",
    footerDocsLink: "Documentation",
    footerGuidesLink: "Guides",
    footerCompareLink: "Compare",
    footerUseCasesLink: "Use cases",
    footerPrivacyLink: "Privacy",
    footerChangelogLink: "Changelog",
    footerFeedLink: "Release feed (Atom)",
    privacyUmamiClause:
      "This site uses self-hosted Umami analytics at u.eslamx7.com without cookies.",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you requested does not exist on feedbackduck.eslamx.com.",
    notFoundCta: "Back to home",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;
