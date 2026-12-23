import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  DASHBOARD_HIGHLIGHTS,
  DASHBOARD_VIEWS,
  FEATURE_GROUPS,
  HERO_FLOW,
  HERO_SHOTS,
  HOME_DOCS,
  INTEGRATION_CHANNELS,
  PLATFORM_LINKS,
  PRIVACY_TILES,
  SDK_SNIPPETS,
  SELF_HOST_CHECKLIST,
  VOICE_FEATURES,
  WORKFLOW_STEPS,
} from "./home-content.ts";
import { buildHomeMarkdown } from "./home-markdown.ts";
import { SITE_ANALYTICS_DISCLOSURE } from "./privacy-content.ts";

describe("home content", () => {
  it("has four workflow steps in order", () => {
    assert.equal(WORKFLOW_STEPS.length, 4);
    WORKFLOW_STEPS.forEach((step, index) => {
      assert.equal(step.tag, `Step 0${index + 1}`);
      assert.match(step.image, new RegExp(`^src/assets/shots/step-${index + 1}-[a-z-]+\\.png$`));
      assert.ok(existsSync(step.image), `${step.image} exists`);
      assert.ok(step.imageAlt.length > 20);
      assert.ok(step.command.length > 0);
    });
  });

  it("places labeled touch points inside each step image", () => {
    for (const step of WORKFLOW_STEPS) {
      assert.ok(step.markers.length > 0, `${step.tag} has at least one touch point`);
      assert.ok(step.markers.length <= 3, `${step.tag} keeps touch points few`);
      for (const marker of step.markers) {
        assert.ok(marker.label.trim().length > 0, `${step.tag} marker has a label`);
        for (const value of [marker.x, marker.y]) {
          assert.ok(
            Number.isFinite(value) && value >= 0 && value <= 100,
            `${step.tag} marker in 0-100`,
          );
        }
      }
    }
  });

  it("frames the app steps as phones and the issue step as a browser capture", () => {
    assert.deepEqual(
      WORKFLOW_STEPS.map((step) => step.frame),
      ["phone", "phone", "phone", "browser"],
    );
  });

  it("uses the supported icon names for steps and privacy tiles", () => {
    const stepIcons = WORKFLOW_STEPS.map((step) => step.icon);
    assert.deepEqual(stepIcons, ["smartphone", "square-pen", "scan-eye", "circle-dot"]);
    assert.equal(PRIVACY_TILES.length, 4);
    for (const tile of PRIVACY_TILES) {
      assert.ok(["cloud-off", "shield-check", "timer", "lock"].includes(tile.icon));
    }
  });

  it("lists four voice features with supported icons", () => {
    assert.equal(VOICE_FEATURES.length, 4);
    const allowed = ["mic", "file-audio", "video", "sliders-horizontal"];
    for (const feature of VOICE_FEATURES) {
      assert.ok(allowed.includes(feature.icon), `${feature.icon} is a supported icon`);
      assert.ok(feature.title.trim().length > 0);
      assert.ok(feature.body.trim().length > 0);
    }
  });

  it("keeps the voice claims exact", () => {
    const text = VOICE_FEATURES.map((feature) => `${feature.title} ${feature.body}`).join(" ");
    for (const claim of [
      "iOS 26+",
      "Android 13+",
      "on-device",
      "2:00",
      ".m4a",
      "90 days",
      "30 s",
      "fields.voice",
      "fields.video",
      "off (the default)",
      "Public repos",
      "Voice note (1:42)",
      "private repos",
    ]) {
      assert.ok(text.includes(claim), `voice copy states "${claim}"`);
    }
  });

  it("keeps the hero slot paths for real screenshots", () => {
    assert.equal(HERO_SHOTS.form.path, "src/assets/shots/hero-form.png");
    assert.equal(HERO_SHOTS.issue.path, "src/assets/shots/hero-issue.png");
    assert.ok(HERO_SHOTS.form.alt.length > 0);
    assert.ok(HERO_SHOTS.issue.alt.length > 0);
  });

  it("groups the features into Capture, Delivery, Privacy, and Developer", () => {
    assert.deepEqual(
      FEATURE_GROUPS.map((group) => group.id),
      ["capture", "delivery", "privacy", "developer"],
    );
    const titles = FEATURE_GROUPS.flatMap((group) => group.features.map((f) => f.title));
    assert.equal(new Set(titles).size, titles.length, "feature titles are unique");
    assert.ok(titles.length >= 18, "the home page lists every shipped feature");
  });

  it("gives each feature an icon, one line, and a docs link", () => {
    const iconFile = readFileSync("src/components/LucideIcon.astro", "utf8");
    const knownRoutes = Object.values(HOME_DOCS);
    for (const group of FEATURE_GROUPS) {
      assert.ok(group.features.length >= 4, `${group.id} has at least four features`);
      for (const feature of group.features) {
        assert.ok(iconFile.includes(`"${feature.icon}"`), `${feature.icon} is a Lucide icon`);
        assert.ok(feature.title.trim().length > 0);
        assert.ok(feature.body.length <= 120, `${feature.title} stays one line`);
        assert.ok(feature.linkLabel.trim().length > 0);
        assert.ok(feature.href.startsWith("/"), `${feature.title} links to a site path`);
        assert.ok(knownRoutes.includes(feature.href as never), `${feature.href} is a docs route`);
      }
    }
  });

  it("links the four platform marks to their docs pages", () => {
    assert.deepEqual(
      PLATFORM_LINKS.map((platform) => platform.href),
      ["/docs/ios/", "/docs/android/", "/docs/flutter/", "/docs/react-native/"],
    );
    assert.deepEqual(
      PLATFORM_LINKS.map((platform) => platform.brand),
      ["swift", "android", "flutter", "react"],
    );
    for (const platform of PLATFORM_LINKS) {
      assert.ok(
        platform.label.startsWith(platform.name),
        "the accessible name starts with the text",
      );
    }
    assert.equal(
      PLATFORM_LINKS.find((platform) => platform.id === "react-native")?.note,
      "incl. Expo",
    );
  });

  it("includes Light and Dark Dashboard screenshots and 5 integration channels", () => {
    assert.equal(DASHBOARD_VIEWS.length, 3);
    for (const view of DASHBOARD_VIEWS) {
      assert.ok(existsSync(view.lightPath), `${view.lightPath} exists`);
      assert.ok(existsSync(view.darkPath), `${view.darkPath} exists`);
      assert.ok(view.alt.length > 20);
      assert.ok(view.caption.length > 20);
    }
    assert.equal(DASHBOARD_HIGHLIGHTS.length, 4);
    assert.deepEqual(
      INTEGRATION_CHANNELS.map((ch) => ch.id),
      ["github", "linear", "jira", "gitlab", "webhook"],
    );
  });

  it("describes the Worker as a D1 inbox with multi-channel fan-out", () => {
    assert.equal(HERO_FLOW.worker.note, "D1 inbox + fan-out");
    assert.ok(HERO_FLOW.worker.body.includes("D1"));
  });

  it("keeps MIT and pill copy off the home page", () => {
    const text = JSON.stringify([
      FEATURE_GROUPS,
      PLATFORM_LINKS,
      HERO_FLOW,
      VOICE_FEATURES,
      PRIVACY_TILES,
      SELF_HOST_CHECKLIST,
      WORKFLOW_STEPS,
    ]);
    assert.ok(!/\bMIT\b/.test(text), "no MIT on the home page");
    assert.ok(!text.includes("Open Source ·"), "no Open Source chip");
  });

  it("builds a home Markdown twin with no code blocks and no MIT", () => {
    const md = buildHomeMarkdown();
    assert.ok(md.startsWith("# Feedback Duck"));
    assert.ok(!md.includes("```"), "no fenced code");
    assert.ok(!/\bMIT\b/.test(md), "no MIT");
    for (const group of FEATURE_GROUPS) {
      assert.ok(md.includes(`### ${group.title}`), `${group.title} group is listed`);
      for (const feature of group.features) {
        assert.ok(md.includes(feature.title), `${feature.title} is listed`);
      }
    }
    for (const platform of PLATFORM_LINKS) {
      assert.ok(md.includes(`https://feedbackduck.eslamx.com${platform.href}`));
    }
  });

  it("keeps the install snippets for the docs page and agent files", () => {
    assert.deepEqual(
      SDK_SNIPPETS.map((snippet) => snippet.lang),
      ["swift", "kotlin"],
    );
  });

  it("discloses the GitHub star widget as the only other third-party script", () => {
    const text = SITE_ANALYTICS_DISCLOSURE.join(" ");
    assert.ok(text.includes("buttons.github.io"));
    assert.ok(text.includes("self-hosted Umami"));
  });
});
