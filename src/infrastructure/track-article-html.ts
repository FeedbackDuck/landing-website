import { githubAttrs, platformFromPath, sdkPlatformAttrs } from "./analytics.ts";

function formatAttrs(attrs: Record<string, string>): string {
  return Object.entries(attrs)
    .map(([key, value]) => ` ${key}="${value.replaceAll('"', "&quot;")}"`)
    .join("");
}

/**
 * Adds Feedback Duck Umami data-track attributes to rendered Markdown anchors
 * pointing to github.com or /docs/<platform>/ so every article passes audit-tracking.mjs
 * without requiring legacy remark/rehype plugins in Astro 7.
 */
export function addTrackingToArticleHtml(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (fullTag, rawAttrs: string) => {
    if (/\bdata-track\s*=/i.test(rawAttrs)) {
      return fullTag;
    }
    const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rawAttrs);
    const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? "";
    if (!href) {
      return fullTag;
    }
    if (/^https?:\/\/github\.com(\/|$)/i.test(href)) {
      return `<a${rawAttrs}${formatAttrs(githubAttrs(href, "article"))}>`;
    }
    const platform = platformFromPath(href);
    if (platform) {
      return `<a${rawAttrs}${formatAttrs(sdkPlatformAttrs(platform, "article"))}>`;
    }
    return fullTag;
  });
}
