import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import {
  HERO_SHOTS,
  PRIVACY_TILES,
  SDK_SNIPPETS,
  VOICE_FEATURES,
  WORKFLOW_STEPS,
} from "./home-content.ts";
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
    const allowed = ["mic", "cloud-off", "file-audio", "sliders-horizontal"];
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
      "180 days",
      "fields.voice",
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

  it("labels the SDK snippets with the right Shiki language", () => {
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
