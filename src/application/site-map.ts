import type { Locale } from "../domain/locale.ts";
import { localizedHref } from "../domain/locale.ts";

export interface SiteRoute {
  readonly id: "home" | "docs" | "privacy" | "contract";
  readonly path: string;
}

export const SITE_ROUTES: readonly SiteRoute[] = [
  { id: "home", path: "/" },
  { id: "docs", path: "/docs" },
  { id: "privacy", path: "/privacy" },
  { id: "contract", path: "/contract/feedback.v1.schema.json" },
] as const;

export function resolveRoutePath(locale: Locale, routeId: SiteRoute["id"]): string {
  const route = SITE_ROUTES.find((entry) => entry.id === routeId);
  return localizedHref(locale, route ? route.path : "/");
}
