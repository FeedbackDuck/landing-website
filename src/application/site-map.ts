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
  readonly forAgents?: boolean;
}

export const SITE_ROUTES: readonly SiteRoute[] = [
  { id: "home", path: "/" },
  { id: "docs", path: "/docs/" },
  { id: "privacy", path: "/privacy/" },
  { id: "contract", path: "/contract/feedback.v1.schema.json" },
  { id: "skill", path: "/SKILL.md", forAgents: true },
  { id: "llms", path: "/llms.txt", forAgents: true },
  { id: "llmsFull", path: "/llms-full.txt", forAgents: true },
  { id: "homeMarkdown", path: "/index.md", forAgents: true },
  { id: "docsMarkdown", path: "/docs.md", forAgents: true },
  { id: "agentSkillsIndex", path: "/.well-known/agent-skills/index.json", forAgents: true },
] as const;

export function routePath(routeId: SiteRouteId): string {
  const route = SITE_ROUTES.find((entry) => entry.id === routeId);
  return route ? route.path : "/";
}

export function resolveRoutePath(locale: Locale, routeId: SiteRouteId): string {
  return localizedHref(locale, routePath(routeId));
}
