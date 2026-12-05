import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HERO_SHOTS, PRIVACY_TILES, SDK_SNIPPETS, WORKFLOW_STEPS } from "./home-content.ts";
import { SITE_ANALYTICS_DISCLOSURE } from "./privacy-content.ts";

describe("home content", () => {
  it("has four workflow steps in order", () => {
    assert.equal(WORKFLOW_STEPS.length, 4);
    WORKFLOW_STEPS.forEach((step, index) => {
      assert.equal(step.tag, `Step 0${index + 1}`);
      assert.equal(step.image, `src/assets/shots/how-${index + 1}.png`);
      assert.ok(step.imageAlt.length > 0);
      assert.ok(step.command.length > 0);
    });
  });

  it("uses the supported icon names for steps and privacy tiles", () => {
    const stepIcons = WORKFLOW_STEPS.map((step) => step.icon);
    assert.deepEqual(stepIcons, ["smartphone", "square-pen", "scan-eye", "circle-dot"]);
    assert.equal(PRIVACY_TILES.length, 4);
    for (const tile of PRIVACY_TILES) {
      assert.ok(["cloud-off", "shield-check", "timer", "lock"].includes(tile.icon));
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
