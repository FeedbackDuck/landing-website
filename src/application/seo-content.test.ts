import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { SITE_ORIGIN } from "../infrastructure/site-links.ts";
import { breadcrumbJsonLd, normalizePath, SEO_ENTRIES, seoFor } from "./seo-content.ts";

const EXPECTED_ROUTES = [
  "/",
  "/docs/",
  "/docs/ios/",
  "/docs/android/",
  "/docs/flutter/",
  "/docs/react-native/",
  "/changelog/",
  "/privacy/",
];

describe("seo content", () => {
  it("has one entry for each route", () => {
    assert.deepEqual(
      SEO_ENTRIES.map((entry) => entry.path),
      EXPECTED_ROUTES,
    );
  });

  it("keeps titles at 60 characters or fewer and unique", () => {
    const titles = SEO_ENTRIES.map((entry) => entry.title);
    for (const entry of SEO_ENTRIES) {
      assert.ok(entry.title.length <= 60, `${entry.path} title is ${entry.title.length} long`);
      assert.ok(entry.title.length >= 20, `${entry.path} title is too short`);
    }
    assert.equal(new Set(titles).size, titles.length);
  });

  it("keeps descriptions between 140 and 160 characters and unique", () => {
    const descriptions = SEO_ENTRIES.map((entry) => entry.description);
    for (const entry of SEO_ENTRIES) {
      const length = entry.description.length;
      assert.ok(length >= 140 && length <= 160, `${entry.path} description is ${length} long`);
    }
    assert.equal(new Set(descriptions).size, descriptions.length);
  });

  it("uses no em dash in any text", () => {
    for (const entry of SEO_ENTRIES) {
      assert.ok(!/—/.test(JSON.stringify(entry)), `${entry.path} has an em dash`);
    }
  });

  it("points each ogImage to a file in public/", () => {
    for (const entry of SEO_ENTRIES) {
      assert.match(entry.ogImage, /^\/og\/[a-z-]+\.png$/);
      assert.ok(existsSync(`public${entry.ogImage}`), `public${entry.ogImage} exists`);
      assert.ok(entry.ogImageAlt.length > 10);
    }
    const images = SEO_ENTRIES.map((entry) => entry.ogImage);
    assert.equal(new Set(images).size, images.length);
  });

  it("has breadcrumbs that end at the page and start at home", () => {
    for (const entry of SEO_ENTRIES) {
      if (entry.path === "/") {
        assert.equal(entry.breadcrumbs.length, 0);
        continue;
      }
      assert.equal(entry.breadcrumbs[0]?.path, "/");
      assert.equal(entry.breadcrumbs.at(-1)?.path, entry.path);
    }
  });

  it("describes home with Organization, WebSite, and SoftwareApplication", () => {
    const home = seoFor("/");
    assert.ok(home);
    const types = home.jsonLd.map((node) => node["@type"]);
    assert.deepEqual(types, ["Organization", "WebSite", "SoftwareApplication"]);
    const app = home.jsonLd.find((node) => node["@type"] === "SoftwareApplication");
    assert.equal(app?.applicationCategory, "DeveloperApplication");
    assert.equal(app?.operatingSystem, "iOS, Android");
    assert.deepEqual(app?.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
    assert.match(String(app?.license), /^https:\/\/github\.com\/FeedbackDuck\/.+\/LICENSE$/);
  });

  it("describes each docs page with a TechArticle", () => {
    for (const entry of SEO_ENTRIES.filter((item) => item.path.startsWith("/docs/"))) {
      assert.equal(entry.jsonLd[0]?.["@type"], "TechArticle", entry.path);
      assert.equal(entry.jsonLd[0]?.url, `${SITE_ORIGIN}${entry.path}`);
    }
  });

  it("names the platforms and key terms in SDK page descriptions", () => {
    const wanted: Record<string, RegExp> = {
      "/docs/ios/": /Swift/,
      "/docs/android/": /Kotlin/,
      "/docs/flutter/": /Flutter/,
      "/docs/react-native/": /React Native/,
    };
    for (const [path, pattern] of Object.entries(wanted)) {
      const entry = seoFor(path);
      assert.ok(entry?.description.match(pattern), `${path} names its platform`);
      assert.match(entry?.description ?? "", /in-app feedback SDK/);
      assert.match(entry?.description ?? "", /GitHub issues/);
      assert.match(entry?.description ?? "", /Cloudflare Worker/);
    }
  });

  it("finds entries for paths with or without a trailing slash", () => {
    assert.equal(seoFor("/docs")?.path, "/docs/");
    assert.equal(seoFor("/docs/ios")?.path, "/docs/ios/");
    assert.equal(seoFor("/docs/ios/?x=1#top")?.path, "/docs/ios/");
    assert.equal(seoFor("/privacy/index.html")?.path, "/privacy/");
    assert.equal(seoFor("/nope/"), undefined);
    assert.equal(normalizePath(""), "/");
  });

  it("builds an absolute BreadcrumbList", () => {
    const list = breadcrumbJsonLd(seoFor("/docs/ios/")?.breadcrumbs ?? []);
    assert.equal(list?.["@type"], "BreadcrumbList");
    const items = list?.itemListElement as { position: number; item: string }[];
    assert.deepEqual(
      items.map((item) => item.position),
      [1, 2, 3],
    );
    assert.equal(items[2]?.item, `${SITE_ORIGIN}/docs/ios/`);
    assert.equal(breadcrumbJsonLd([]), undefined);
  });
});
