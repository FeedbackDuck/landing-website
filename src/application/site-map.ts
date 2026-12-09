import type { Locale } from "../domain/locale.ts";
import { localizedHref } from "../domain/locale.ts";

export type SiteRouteId =
  | "home"
  | "docs"
  | "docsIos"
  | "docsAndroid"
  | "docsFlutter"
  | "docsReactNative"
  | "privacy"
  | "changelog"
  | "changelogMarkdown"
  | "changelogFeed"
  | "contract"
  | "uploadsContract"
  | "skill"
  | "llms"
  | "llmsFull"
  | "homeMarkdown"
  | "docsMarkdown"
  | "docsIosMarkdown"
  | "docsAndroidMarkdown"
  | "docsFlutterMarkdown"
  | "docsReactNativeMarkdown"
  | "agentSkillsIndex";

export interface SiteRoute {
  readonly id: SiteRouteId;
  readonly path: string;
  /** Agent-readable files: plain text, Markdown, or JSON for coding agents. */
}

export const SITE_ROUTES: readonly SiteRoute[] = [
  { id: "home", path: "/" },
  { id: "docs", path: "/docs/" },
  { id: "docsIos", path: "/docs/ios/" },
  { id: "docsAndroid", path: "/docs/android/" },
  { id: "docsFlutter", path: "/docs/flutter/" },
  { id: "docsReactNative", path: "/docs/react-native/" },
  { id: "privacy", path: "/privacy/" },
  { id: "changelog", path: "/changelog/" },
  { id: "changelogMarkdown", path: "/changelog.md" },
  { id: "changelogFeed", path: "/changelog.xml" },
  { id: "contract", path: "/contract/feedback.v2.schema.json" },
  { id: "uploadsContract", path: "/contract/uploads.v2.schema.json" },
  { id: "skill", path: "/SKILL.md" },
  { id: "llms", path: "/llms.txt" },
  { id: "llmsFull", path: "/llms-full.txt" },
  { id: "homeMarkdown", path: "/index.md" },
  { id: "docsMarkdown", path: "/docs.md" },
  { id: "docsIosMarkdown", path: "/docs/ios.md" },
  { id: "docsAndroidMarkdown", path: "/docs/android.md" },
  { id: "docsFlutterMarkdown", path: "/docs/flutter.md" },
  { id: "docsReactNativeMarkdown", path: "/docs/react-native.md" },
  { id: "agentSkillsIndex", path: "/.well-known/agent-skills/index.json" },
] as const;

export function routePath(routeId: SiteRouteId): string {
  const route = SITE_ROUTES.find((entry) => entry.id === routeId);
  return route ? route.path : "/";
}

export function resolveRoutePath(locale: Locale, routeId: SiteRouteId): string {
  return localizedHref(locale, routePath(routeId));
}
