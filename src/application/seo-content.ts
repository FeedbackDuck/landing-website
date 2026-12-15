import { REPO_LINKS, SDK_VERSION, SITE_ORIGIN } from "../infrastructure/site-links.ts";
import { CHANGELOG_DESCRIPTION } from "./changelog-content.ts";

// Search and social metadata for every HTML route. This module has no import.meta.env access,
// so Node unit tests can load it. BaseLayout reads it through seoFor(path).

const PRODUCT_NAME = "Feedback Duck";
export const LICENSE_URL = `${REPO_LINKS.sdk}/blob/main/LICENSE`;
const GITHUB_ORG_URL = "https://github.com/FeedbackDuck";

export interface Breadcrumb {
  readonly name: string;
  readonly path: string;
}

export type JsonLdNode = Readonly<Record<string, unknown>>;

export interface SeoEntry {
  readonly path: string;
  /** Full text for the title tag. Includes the brand. At most 60 characters. */
  readonly title: string;
  /** Between 140 and 160 characters. */
  readonly description: string;
  /** Path of a 1200x630 PNG in public/. */
  readonly ogImage: string;
  readonly ogImageAlt: string;
  readonly ogType: "website" | "article";
  readonly breadcrumbs: readonly Breadcrumb[];
  readonly jsonLd: readonly JsonLdNode[];
}

const HOME_CRUMB: Breadcrumb = { name: PRODUCT_NAME, path: "/" };
const DOCS_CRUMB: Breadcrumb = { name: "Docs", path: "/docs/" };

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}

/** Return the path with one leading slash and one trailing slash. Drop query and hash. */
export function normalizePath(path: string): string {
  const clean = (path.split(/[?#]/)[0] ?? "").replace(/index\.html$/, "");
  const withLead = clean.startsWith("/") ? clean : `/${clean}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

const organization: JsonLdNode = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: PRODUCT_NAME,
  url: `${SITE_ORIGIN}/`,
  logo: absoluteUrl("/app-icon.png"),
  sameAs: [GITHUB_ORG_URL, REPO_LINKS.worker, REPO_LINKS.sdk, REPO_LINKS.web],
};

const website: JsonLdNode = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  name: PRODUCT_NAME,
  url: `${SITE_ORIGIN}/`,
  inLanguage: "en",
  publisher: { "@id": `${SITE_ORIGIN}/#organization` },
};

const softwareApplication: JsonLdNode = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_ORIGIN}/#software`,
  name: PRODUCT_NAME,
  description:
    "Open-source in-app feedback SDK for iOS, Android, Flutter, and React Native. A self-hosted Cloudflare Worker stores reports in D1 with a triage Dashboard and fans out to GitHub, Linear, Jira, GitLab, and webhooks.",
  url: `${SITE_ORIGIN}/`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "iOS, Android",
  softwareVersion: SDK_VERSION,
  downloadUrl: REPO_LINKS.sdk,
  codeRepository: REPO_LINKS.worker,
  license: LICENSE_URL,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": `${SITE_ORIGIN}/#organization` },
};

function techArticle(entry: {
  path: string;
  ogImage: string;
  headline: string;
  description: string;
  about: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: entry.headline,
    description: entry.description,
    url: absoluteUrl(entry.path),
    mainEntityOfPage: absoluteUrl(entry.path),
    inLanguage: "en",
    about: entry.about,
    image: absoluteUrl(entry.ogImage),
    author: { "@id": `${SITE_ORIGIN}/#organization` },
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    license: LICENSE_URL,
  };
}

interface DocsPageInput {
  readonly slug: "ios" | "android" | "flutter" | "react-native";
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly headline: string;
}

const SDK_PAGES: readonly DocsPageInput[] = [
  {
    slug: "ios",
    label: "iOS",
    title: "iOS SDK · Swift in-app feedback · Feedback Duck",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Swift or SwiftUI app with Swift Package Manager. Send bug reports as GitHub issues via your Cloudflare Worker.",
    headline: "Feedback Duck iOS SDK for Swift and SwiftUI",
  },
  {
    slug: "android",
    label: "Android",
    title: "Android SDK · Kotlin in-app feedback · Feedback Duck",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Kotlin or Jetpack Compose app with Gradle. Send bug reports as GitHub issues through your own Cloudflare Worker.",
    headline: "Feedback Duck Android SDK for Kotlin and Jetpack Compose",
  },
  {
    slug: "flutter",
    label: "Flutter",
    title: "Flutter SDK · In-app feedback · Feedback Duck",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Flutter app for iOS and Android. Send bug reports as GitHub issues through a Cloudflare Worker that you host.",
    headline: "Feedback Duck Flutter SDK for iOS and Android",
  },
  {
    slug: "react-native",
    label: "React Native",
    title: "React Native SDK · In-app feedback · Feedback Duck",
    description:
      "Add the Feedback Duck in-app feedback SDK to a React Native or Expo app. Send bug reports as GitHub issues for iOS and Android through your Cloudflare Worker.",
    headline: "Feedback Duck React Native SDK for iOS and Android",
  },
];

const sdkEntries: readonly SeoEntry[] = SDK_PAGES.map((page) => {
  const path = `/docs/${page.slug}/`;
  return {
    path,
    title: page.title,
    description: page.description,
    ogImage: `/og/${page.slug}.png`,
    ogImageAlt: `${page.label} SDK setup for Feedback Duck in-app feedback`,
    ogType: "article",
    breadcrumbs: [HOME_CRUMB, DOCS_CRUMB, { name: `${page.label} SDK`, path }],
    jsonLd: [
      techArticle({
        path,
        ogImage: `/og/${page.slug}.png`,
        headline: page.headline,
        description: page.description,
        about: `${page.label} in-app feedback SDK`,
      }),
    ],
  };
});

const HOME_DESCRIPTION =
  "Open-source in-app feedback SDK for iOS, Android, Flutter, and React Native. One Cloudflare Worker hosts a D1 Dashboard and routes to 5 trackers.";
const DOCS_DESCRIPTION =
  "Self-host the Feedback Duck Cloudflare Worker with D1 and Dashboard, attach GitHub, Linear, Jira, GitLab, or webhooks, and add the mobile SDKs.";

export const SEO_ENTRIES: readonly SeoEntry[] = [
  {
    path: "/",
    title: "Feedback Duck · In-app feedback Dashboard & SDKs",
    description: HOME_DESCRIPTION,
    ogImage: "/og/home.png",
    ogImageAlt: "Feedback Duck: self-hosted in-app feedback Dashboard and mobile SDKs",
    ogType: "website",
    breadcrumbs: [],
    jsonLd: [organization, website, softwareApplication],
  },
  {
    path: "/docs/",
    title: "Docs · Self-host the Feedback Duck Worker and SDKs",
    description: DOCS_DESCRIPTION,
    ogImage: "/og/docs.png",
    ogImageAlt: "Feedback Duck documentation for the Cloudflare Worker and the mobile SDKs",
    ogType: "article",
    breadcrumbs: [HOME_CRUMB, DOCS_CRUMB],
    jsonLd: [
      techArticle({
        path: "/docs/",
        ogImage: "/og/docs.png",
        headline: "Feedback Duck documentation",
        description: DOCS_DESCRIPTION,
        about: "Self-hosted in-app feedback Worker and mobile SDKs",
      }),
    ],
  },
  ...sdkEntries,
  {
    path: "/changelog/",
    title: "Changelog · Feedback Duck SDK and Worker releases",
    description: CHANGELOG_DESCRIPTION,
    ogImage: "/og/changelog.png",
    ogImageAlt: "Feedback Duck changelog: SDK and Worker releases with upgrade notes",
    ogType: "website",
    breadcrumbs: [HOME_CRUMB, { name: "Changelog", path: "/changelog/" }],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Feedback Duck changelog",
        description: CHANGELOG_DESCRIPTION,
        url: absoluteUrl("/changelog/"),
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        about: { "@id": `${SITE_ORIGIN}/#software` },
      },
    ],
  },
  {
    path: "/privacy/",
    title: "Privacy · How Feedback Duck handles your data",
    description:
      "Feedback Duck keeps no central collector. Your Cloudflare Worker stores reports in your own D1 and routes to your channels, with cookie-free analytics.",
    ogImage: "/og/privacy.png",
    ogImageAlt: "Feedback Duck privacy: no central collector, full repository ownership",
    ogType: "website",
    breadcrumbs: [HOME_CRUMB, { name: "Privacy", path: "/privacy/" }],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Feedback Duck privacy",
        url: absoluteUrl("/privacy/"),
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      },
    ],
  },
];

export function seoFor(path: string): SeoEntry | undefined {
  const key = normalizePath(path);
  return SEO_ENTRIES.find((entry) => entry.path === key);
}

export function breadcrumbJsonLd(breadcrumbs: readonly Breadcrumb[]): JsonLdNode | undefined {
  if (breadcrumbs.length === 0) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}
