// Browser side of the Umami event tracking. Pure logic lives in analytics.ts.
// BaseLayout calls initAnalytics() once. Component scripts import trackElement
// and trackEvent. Every call to Umami is guarded, so a blocked tracker never throws.

import {
  ATTRIBUTION_STORAGE_KEY,
  type Attribution,
  buildEvents,
  type EventData,
  type EventValue,
  isManualTrack,
  outboundTarget,
  parseAttribution,
  readAttribution,
  TRACK_ATTR,
} from "./analytics.ts";

interface UmamiTracker {
  track?: (name: string, data?: EventData) => void;
}

const READY_TIMEOUT_MS = 3000;
const READY_POLL_MS = 100;
const HOME_SECTIONS = new Set([
  "features",
  "flow",
  "voice",
  "privacy",
  "checklist",
  "agent-install",
  "deploy",
]);

let attribution: Attribution = {};
let started = false;

function umami(): UmamiTracker | undefined {
  return (window as Window & { umami?: UmamiTracker }).umami;
}

function isReady(): boolean {
  return typeof umami()?.track === "function";
}

function send(events: ReturnType<typeof buildEvents>): void {
  for (const event of events) {
    try {
      umami()?.track?.(event.name, event.data);
    } catch {
      /* tracker failed: never break the page */
    }
  }
}

/** Run `action` once Umami is loaded. Gives up after about 3 seconds. */
function whenReady(action: () => void): void {
  if (isReady()) {
    action();
    return;
  }
  const startedAt = Date.now();
  const timer = window.setInterval(() => {
    if (isReady()) {
      window.clearInterval(timer);
      action();
    } else if (Date.now() - startedAt >= READY_TIMEOUT_MS) {
      window.clearInterval(timer);
    }
  }, READY_POLL_MS);
}

function loadAttribution(): void {
  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (stored !== null) {
      attribution = readAttribution(stored);
      return;
    }
    attribution = parseAttribution(window.location.search, document.referrer, window.location.host);
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    /* storage blocked: keep attribution for this page view only */
    attribution = parseAttribution(window.location.search, document.referrer, window.location.host);
  }
}

function eventsFor(
  name: string,
  attributes: Iterable<{ name: string; value: string }>,
  sectionId = "",
) {
  return buildEvents({ name, attributes, page: window.location.pathname, attribution, sectionId });
}

/** Fire one named event with explicit data. Use for events that no element carries. */
export function trackEvent(name: string, data: Record<string, EventValue> = {}): void {
  const attributes = Object.entries(data).map(([key, value]) => ({
    name: `data-track-${key}`,
    value: String(value),
  }));
  send(eventsFor(name, attributes));
}

/** Fire the event described by the data-track-* attributes of one element. */
export function trackElement(element: Element): void {
  const name = element.getAttribute(TRACK_ATTR);
  if (!name) {
    return;
  }
  const sectionId = element.closest("section[id]")?.id ?? "";
  send(eventsFor(name, Array.from(element.attributes), sectionId));
}

function onClick(event: MouseEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) {
    return;
  }
  const tracked = target.closest(`[${TRACK_ATTR}]`);
  if (tracked) {
    if (!isManualTrack(Array.from(tracked.attributes))) {
      trackElement(tracked);
    }
    return;
  }
  const anchor = target.closest("a[href]");
  const outbound = anchor
    ? outboundTarget(anchor.getAttribute("href") ?? "", window.location.href)
    : null;
  if (outbound) {
    trackEvent("outbound_click", { host: outbound.host, href: outbound.href });
  }
}

// The GitHub star widget renders inside a cross-origin iframe, so no click event reaches us.
// A click on the iframe blurs the window while the pointer is over the widget.
function watchStarWidget(): void {
  window.addEventListener("blur", () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (!(active instanceof HTMLIFrameElement)) {
        return;
      }
      const holder = active.closest("[data-gh-star]");
      if (holder?.matches(":hover")) {
        trackElement(holder);
      }
    }, 0);
  });
  window.addEventListener("focus", () => {
    const active = document.activeElement;
    if (active instanceof HTMLIFrameElement && active.closest("[data-gh-star]")) {
      active.blur();
    }
  });
}

function watchSections(): void {
  if (document.body.dataset.page !== "home" || !("IntersectionObserver" in window)) {
    return;
  }
  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const section = (entry.target as HTMLElement).dataset.sectionView ?? "";
        if (!entry.isIntersecting || seen.has(section)) {
          continue;
        }
        seen.add(section);
        observer.unobserve(entry.target);
        whenReady(() => trackEvent("section_view", { section }));
      }
    },
    // Fire when a section crosses the middle band of the viewport. Works for tall sections.
    { rootMargin: "-30% 0px -30% 0px", threshold: 0 },
  );
  document.querySelectorAll<HTMLElement>("[data-section-view]").forEach((element) => {
    if (HOME_SECTIONS.has(element.dataset.sectionView ?? "")) {
      observer.observe(element);
    }
  });
}

// /docs redirects old hashes to a platform page and adds ?from=<hash>. Umami is not loaded then.
function reportLegacyRedirect(): void {
  const url = new URL(window.location.href);
  const fromHash = url.searchParams.get("from");
  if (!fromHash || !url.pathname.startsWith("/docs/")) {
    return;
  }
  url.searchParams.delete("from");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  whenReady(() => trackEvent("docs_legacy_redirect", { from_hash: fromHash, to: url.pathname }));
}

function reportNotFound(): void {
  if (document.body.dataset.page === "not-found") {
    whenReady(() => trackEvent("not_found", { path: window.location.pathname }));
  }
}

export function initAnalytics(): void {
  if (started) {
    return;
  }
  started = true;
  loadAttribution();
  document.addEventListener("click", onClick, true);
  watchStarWidget();
  watchSections();
  reportLegacyRedirect();
  reportNotFound();
}
