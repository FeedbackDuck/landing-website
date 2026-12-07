import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildEvents,
  collectEventData,
  dataKeyFromAttribute,
  expandEventNames,
  githubAttrs,
  githubRepoFromHref,
  isManualTrack,
  MAX_EVENT_NAME_LENGTH,
  outboundTarget,
  parseAttribution,
  platformFromPath,
  readAttribution,
  resolveAutoSection,
  safeEventName,
  sdkPlatformAttrs,
  slugify,
  snakeCase,
  trackAttrs,
} from "./analytics.ts";

describe("snake case and slugs", () => {
  it("converts kebab and camel case", () => {
    assert.equal(snakeCase("react-native"), "react_native");
    assert.equal(snakeCase("pageSection"), "page_section");
    assert.equal(snakeCase("  Copy agent prompt! "), "copy_agent_prompt");
  });

  it("slugifies a title and caps the length", () => {
    assert.equal(
      slugify("Recommended: paste into your coding agent"),
      "recommended_paste_into_your_coding_agent",
    );
    assert.ok(slugify("a".repeat(120)).length <= 40);
  });

  it("keeps event names within the Umami limit", () => {
    assert.ok(safeEventName("x".repeat(80)).length <= MAX_EVENT_NAME_LENGTH);
    assert.equal(safeEventName("Code Copy"), "code_copy");
  });
});

describe("collectEventData", () => {
  it("maps data-track-* attributes to snake_case keys", () => {
    const data = collectEventData([
      { name: "data-track", value: "sdk_platform_click" },
      { name: "data-track-platform", value: "react-native" },
      { name: "data-track-page-section", value: "install" },
      { name: "class", value: "x" },
    ]);
    assert.deepEqual(data, { platform: "react-native", page_section: "install" });
  });

  it("drops empty values and control attributes", () => {
    const attrs = [
      { name: "data-track-when", value: "manual" },
      { name: "data-track-block", value: "  " },
      { name: "data-track-lang", value: "swift" },
    ];
    assert.deepEqual(collectEventData(attrs), { lang: "swift" });
    assert.equal(isManualTrack(attrs), true);
    assert.equal(isManualTrack([{ name: "data-track-lang", value: "swift" }]), false);
  });

  it("ignores data-umami-event and plain data-track", () => {
    assert.equal(dataKeyFromAttribute("data-umami-event"), null);
    assert.equal(dataKeyFromAttribute("data-track"), null);
    assert.equal(dataKeyFromAttribute("data-track-feature"), "feature");
  });
});

describe("dual events", () => {
  it("fires sdk_<platform>_click next to sdk_platform_click", () => {
    assert.deepEqual(expandEventNames("sdk_platform_click", { platform: "ios" }), [
      "sdk_platform_click",
      "sdk_ios_click",
    ]);
    assert.deepEqual(expandEventNames("sdk_platform_click", { platform: "react-native" }), [
      "sdk_platform_click",
      "sdk_react_native_click",
    ]);
  });

  it("fires one event for every other name", () => {
    assert.deepEqual(expandEventNames("github_click", { repo: "sdk" }), ["github_click"]);
    assert.deepEqual(expandEventNames("sdk_platform_click", {}), ["sdk_platform_click"]);
  });
});

describe("attribution", () => {
  it("reads utm, click ids, ref, and the external referrer host", () => {
    const result = parseAttribution(
      "?utm_source=hn&utm_medium=post&utm_campaign=launch&gclid=g1&fbclid=f1&ref=friend&other=1",
      "https://news.ycombinator.com/item?id=1",
      "feedbackduck.eslamx.com",
    );
    assert.deepEqual(result, {
      utm_source: "hn",
      utm_medium: "post",
      utm_campaign: "launch",
      gclid: "g1",
      fbclid: "f1",
      ref: "friend",
      referrer_host: "news.ycombinator.com",
    });
  });

  it("ignores own-site and invalid referrers", () => {
    assert.deepEqual(
      parseAttribution("", "https://feedbackduck.eslamx.com/docs/", "feedbackduck.eslamx.com"),
      {},
    );
    assert.deepEqual(parseAttribution("", "not a url", "feedbackduck.eslamx.com"), {});
  });

  it("reads stored JSON and drops unknown keys", () => {
    assert.deepEqual(readAttribution('{"utm_source":"x","evil":"y","gclid":5}'), {
      utm_source: "x",
    });
    assert.deepEqual(readAttribution("{bad json"), {});
    assert.deepEqual(readAttribution(null), {});
  });
});

describe("buildEvents", () => {
  const attribution = { utm_source: "hn", referrer_host: "news.ycombinator.com" };

  it("merges attribution, element data, and page", () => {
    const [event] = buildEvents({
      name: "github_click",
      attributes: [
        { name: "data-track-repo", value: "sdk" },
        { name: "data-track-location", value: "footer" },
      ],
      page: "/docs/ios/",
      attribution,
    });
    assert.deepEqual(event, {
      name: "github_click",
      data: {
        utm_source: "hn",
        referrer_host: "news.ycombinator.com",
        repo: "sdk",
        location: "footer",
        page: "/docs/ios/",
      },
    });
  });

  it("returns two events with the same data for an SDK platform link", () => {
    const events = buildEvents({
      name: "sdk_platform_click",
      attributes: [
        { name: "data-track-platform", value: "react-native" },
        { name: "data-track-location", value: "hero" },
      ],
      page: "/",
    });
    assert.deepEqual(
      events.map((event) => event.name),
      ["sdk_platform_click", "sdk_react_native_click"],
    );
    assert.deepEqual(events[0]?.data, { platform: "react-native", location: "hero", page: "/" });
    assert.deepEqual(events[1]?.data, events[0]?.data);
  });

  it("lets element data win over attribution and resolves page_section=auto", () => {
    const [event] = buildEvents({
      name: "code_copy",
      attributes: [
        { name: "data-track-page-section", value: "auto" },
        { name: "data-track-ref", value: "element" },
      ],
      page: "/docs/",
      attribution: { ref: "url" },
      sectionId: "self-host",
    });
    assert.equal(event?.data.ref, "element");
    assert.equal(event?.data.page_section, "self-host");
    assert.equal(resolveAutoSection({ page_section: "auto" }, "").page_section, "page");
  });
});

describe("link helpers", () => {
  it("detects external links and strips query and hash", () => {
    assert.deepEqual(
      outboundTarget("https://eslamx.com/a?b=1#c", "https://feedbackduck.eslamx.com/"),
      {
        host: "eslamx.com",
        href: "https://eslamx.com/a",
      },
    );
    assert.equal(outboundTarget("/docs/", "https://feedbackduck.eslamx.com/"), null);
    assert.equal(
      outboundTarget("https://feedbackduck.eslamx.com/x", "https://feedbackduck.eslamx.com/"),
      null,
    );
    assert.equal(outboundTarget("mailto:a@b.c", "https://feedbackduck.eslamx.com/"), null);
  });

  it("names the GitHub repo", () => {
    assert.equal(githubRepoFromHref("https://github.com/FeedbackDuck/worker"), "worker");
    assert.equal(
      githubRepoFromHref("https://github.com/FeedbackDuck/sdk/blob/v3.1.0/docs/API.md"),
      "sdk",
    );
    assert.equal(
      githubRepoFromHref("https://github.com/FeedbackDuck/landing-website"),
      "landing-website",
    );
    assert.equal(githubRepoFromHref("https://github.com/FeedbackDuck"), "org");
    assert.equal(githubRepoFromHref("https://example.com/FeedbackDuck/sdk"), null);
  });

  it("finds the platform of a docs path", () => {
    assert.equal(platformFromPath("/docs/react-native/"), "react-native");
    assert.equal(platformFromPath("/docs/ios"), "ios");
    assert.equal(platformFromPath("/docs/android/#voice-input"), "android");
    assert.equal(platformFromPath("/docs/"), null);
    assert.equal(platformFromPath("/docs/ios.md"), null);
  });

  it("builds spreadable attribute maps", () => {
    assert.deepEqual(
      trackAttrs("code_copy", { block: "x", page_section: "auto", lang: undefined }),
      {
        "data-track": "code_copy",
        "data-track-block": "x",
        "data-track-page-section": "auto",
      },
    );
    assert.deepEqual(sdkPlatformAttrs("flutter", "hero", { feature: "sdk_docs" }), {
      "data-track": "sdk_platform_click",
      "data-track-platform": "flutter",
      "data-track-location": "hero",
      "data-track-feature": "sdk_docs",
    });
    assert.deepEqual(githubAttrs("https://github.com/FeedbackDuck/worker", "docs"), {
      "data-track": "github_click",
      "data-track-repo": "worker",
      "data-track-location": "docs",
    });
  });
});

describe("attribution privacy", () => {
  it("drops campaign values that could carry an email, a URL, or a long id", () => {
    const result = parseAttribution(
      `?utm_source=news&utm_term=${encodeURIComponent("a@b.co")}&ref=${encodeURIComponent("https://x.y/z")}&utm_content=${"x".repeat(65)}`,
      "",
      "feedbackduck.eslamx.com",
    );
    assert.deepEqual(result, { utm_source: "news" });
  });
});
