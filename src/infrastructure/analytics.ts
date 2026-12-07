// Pure analytics helpers. No DOM access, so Node unit tests can load this file.
// analytics-client.ts is the one browser module that uses them.
//
// Scheme: an element carries data-track="<event_name>" and any number of
// data-track-<key>="<value>" attributes. Write the key in kebab-case: HTML lowercases
// attribute names, so camelCase is lost. It becomes snake_case in the event data.
// Never use data-umami-event.

/** Umami limit: event names have at most 50 characters. */
export const MAX_EVENT_NAME_LENGTH = 50;
/** Umami limit is 500 characters per string. Stay well below it. */
export const MAX_VALUE_LENGTH = 200;

export const TRACK_ATTR = "data-track";
export const TRACK_DATA_PREFIX = "data-track-";

/** Control attributes. They steer the tracker and never become event data. */
const CONTROL_KEYS: ReadonlySet<string> = new Set(["when"]);

/** The event name that fires a second, platform-specific event (Pillar 5). */
export const SDK_PLATFORM_EVENT = "sdk_platform_click";

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "ref",
] as const;

export const ATTRIBUTION_STORAGE_KEY = "fd-attribution";

export type EventValue = string | number;
export type EventData = Record<string, EventValue>;

export interface TrackedEvent {
  readonly name: string;
  readonly data: EventData;
}

export interface AttributeLike {
  readonly name: string;
  readonly value: string;
}

/** "react-native" and "reactNative" both become "react_native". */
export function snakeCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

/** Short slug for a title, used for the `block` and `feature` values. */
export function slugify(value: string, maxLength = 40): string {
  const slug = snakeCase(value);
  return slug.length <= maxLength ? slug : slug.slice(0, maxLength).replace(/_+$/g, "");
}

export function clampValue(value: string, maxLength = MAX_VALUE_LENGTH): string {
  const clean = value.trim();
  return clean.length <= maxLength ? clean : clean.slice(0, maxLength);
}

export function safeEventName(name: string): string {
  const clean = snakeCase(name);
  return clean.length <= MAX_EVENT_NAME_LENGTH ? clean : clean.slice(0, MAX_EVENT_NAME_LENGTH);
}

/** Data key for one attribute, or null when it is not a data-track-* data attribute. */
export function dataKeyFromAttribute(attributeName: string): string | null {
  const lower = attributeName.toLowerCase();
  if (!lower.startsWith(TRACK_DATA_PREFIX)) {
    return null;
  }
  const key = snakeCase(lower.slice(TRACK_DATA_PREFIX.length));
  if (key === "" || CONTROL_KEYS.has(key)) {
    return null;
  }
  return key;
}

/** Every data-track-* attribute becomes one data key. Empty values are dropped. */
export function collectEventData(attributes: Iterable<AttributeLike>): EventData {
  const data: EventData = {};
  for (const attribute of attributes) {
    const key = dataKeyFromAttribute(attribute.name);
    const value = clampValue(attribute.value);
    if (key !== null && value !== "") {
      data[key] = value;
    }
  }
  return data;
}

/** True when the script (not the global click listener) fires this element's event. */
export function isManualTrack(attributes: Iterable<AttributeLike>): boolean {
  for (const attribute of attributes) {
    if (attribute.name.toLowerCase() === `${TRACK_DATA_PREFIX}when`) {
      return attribute.value.trim() === "manual";
    }
  }
  return false;
}

/** The main event, plus `sdk_<platform>_click` for SDK platform links (Pillar 5). */
export function expandEventNames(name: string, data: EventData): string[] {
  const primary = safeEventName(name);
  if (primary !== SDK_PLATFORM_EVENT) {
    return [primary];
  }
  const platform = data.platform;
  if (typeof platform !== "string" || platform === "") {
    return [primary];
  }
  return [primary, safeEventName(`sdk_${snakeCase(platform)}_click`)];
}

export type Attribution = Partial<
  Record<(typeof ATTRIBUTION_KEYS)[number] | "referrer_host", string>
>;

/** Campaign values are short tokens. Drop anything that could carry an email, a URL, or an id blob. */
export const MAX_ATTRIBUTION_LENGTH = 64;
export function isSafeAttributionValue(value: string): boolean {
  return value.length <= MAX_ATTRIBUTION_LENGTH && !value.includes("@") && !value.includes("://");
}

/** First-touch attribution from the landing URL and the referrer. Own-site referrers are ignored. */
export function parseAttribution(search: string, referrer: string, ownHost: string): Attribution {
  const result: Attribution = {};
  const params = new URLSearchParams(search);
  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (value && isSafeAttributionValue(value)) {
      result[key] = value;
    }
  }
  if (referrer) {
    try {
      const host = new URL(referrer).host;
      if (host !== "" && host !== ownHost) {
        result.referrer_host = host;
      }
    } catch {
      /* not a valid URL: ignore */
    }
  }
  return result;
}

/** Keep only known keys with string values from a stored JSON blob. */
export function readAttribution(raw: string | null | undefined): Attribution {
  if (!raw) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return {};
    }
    const result: Attribution = {};
    for (const key of [...ATTRIBUTION_KEYS, "referrer_host"] as const) {
      const value = (parsed as Record<string, unknown>)[key];
      if (typeof value === "string" && value !== "") {
        result[key] = clampValue(value);
      }
    }
    return result;
  } catch {
    return {};
  }
}

/** Replace data values equal to "auto" for `page_section` with the surrounding section id. */
export function resolveAutoSection(data: EventData, sectionId: string): EventData {
  if (data.page_section !== "auto") {
    return data;
  }
  return { ...data, page_section: sectionId || "page" };
}

export interface BuildEventsInput {
  readonly name: string;
  readonly attributes: Iterable<AttributeLike>;
  readonly page: string;
  readonly attribution?: Attribution;
  /** Id of the nearest section, to resolve `page_section="auto"`. */
  readonly sectionId?: string;
}

/**
 * Event data = attribution, then every data-track-* attribute, then `page`.
 * Element attributes win over attribution so a clash never hides the click context.
 */
export function buildEvents(input: BuildEventsInput): TrackedEvent[] {
  const fromElement = resolveAutoSection(collectEventData(input.attributes), input.sectionId ?? "");
  const data: EventData = { ...input.attribution, ...fromElement, page: input.page };
  return expandEventNames(input.name, data).map((name) => ({ name, data }));
}

export interface OutboundTarget {
  readonly host: string;
  readonly href: string;
}

/** External http(s) link target, without query or hash. Null for same-site and other schemes. */
export function outboundTarget(href: string, baseUrl: string): OutboundTarget | null {
  try {
    const base = new URL(baseUrl);
    const url = new URL(href, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (url.host === base.host) {
      return null;
    }
    return { host: url.host, href: clampValue(`${url.origin}${url.pathname}`) };
  } catch {
    return null;
  }
}

const GITHUB_REPOS: ReadonlySet<string> = new Set([
  "worker",
  "sdk",
  "instance",
  "landing-website",
  "demo",
]);

/** Repo name for a github.com link: worker, sdk, instance, landing-website, demo, or "org". */
export function githubRepoFromHref(href: string): string | null {
  try {
    const url = new URL(href);
    if (url.host !== "github.com") {
      return null;
    }
    const [, repo] = url.pathname.split("/").filter(Boolean);
    if (repo === undefined) {
      return "org";
    }
    return GITHUB_REPOS.has(repo) ? repo : slugify(repo);
  } catch {
    return null;
  }
}

const PLATFORM_PATH = /^\/docs\/(ios|android|flutter|react-native)\/?$/;

/** Platform id for a link to /docs/<platform>/, else null. Hash and query are ignored. */
export function platformFromPath(path: string): string | null {
  return PLATFORM_PATH.exec(path.split(/[?#]/)[0] ?? "")?.[1] ?? null;
}

/** Spreadable attributes for an Astro element: { "data-track": name, "data-track-key": value }. */
export function trackAttrs(
  name: string,
  data: Readonly<Record<string, string | undefined>> = {},
): Record<string, string> {
  const attrs: Record<string, string> = { [TRACK_ATTR]: name };
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== "") {
      attrs[`${TRACK_DATA_PREFIX}${key.replace(/_/g, "-")}`] = value;
    }
  }
  return attrs;
}

/** Attributes for a link to a docs platform page. Fires sdk_platform_click and its dual. */
export function sdkPlatformAttrs(
  platform: string,
  location: string,
  extra: Readonly<Record<string, string | undefined>> = {},
): Record<string, string> {
  return trackAttrs(SDK_PLATFORM_EVENT, { platform, location, ...extra });
}

/** Attributes for any link to github.com. The repo name comes from the URL. */
export function githubAttrs(href: string, location: string): Record<string, string> {
  return trackAttrs("github_click", { repo: githubRepoFromHref(href) ?? "org", location });
}
