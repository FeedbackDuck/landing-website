import type { Locale } from "../domain/locale.ts";
import { localizedHref } from "../domain/locale.ts";

export type SiteRouteId =
  | "home"
  | "docs"
  | "privacy"
  | "contract"
  | "skill"
  | "llms"
  | "llmsFull"
  | "homeMarkdown"
  | "docsMarkdown"
  | "agentSkillsIndex";

export interface SiteRoute {
  readonly id: SiteRouteId;
  readonly path: string;
  /** Agent-readable files: plain text, Markdown, or JSON for coding agents. */
}

export const SITE_ROUTES: readonly SiteRoute[] = [
  { id: "home", path: "/" },
  { id: "docs", path: "/docs/" },
  { id: "privacy", path: "/privacy/" },
  { id: "contract", path: "/contract/feedback.v1.schema.json" },
  { id: "skill", path: "/SKILL.md" },
  { id: "llms", path: "/llms.txt" },
  { id: "llmsFull", path: "/llms-full.txt" },
  { id: "homeMarkdown", path: "/index.md" },
  { id: "docsMarkdown", path: "/docs.md" },
  { id: "agentSkillsIndex", path: "/.well-known/agent-skills/index.json" },
] as const;

export function routePath(routeId: SiteRouteId): string {
  const route = SITE_ROUTES.find((entry) => entry.id === routeId);
  return route ? route.path : "/";
}

export function resolveRoutePath(locale: Locale, routeId: SiteRouteId): string {
  return localizedHref(locale, routePath(routeId));
}
