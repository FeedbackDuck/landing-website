import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addTrackingToArticleHtml } from "./track-article-html.ts";

describe("addTrackingToArticleHtml", () => {
  it("adds github_click tracking to github.com anchors", () => {
    const out = addTrackingToArticleHtml(
      '<p>See <a href="https://github.com/FeedbackDuck/worker">Worker</a>.</p>',
    );
    assert.match(out, /data-track="github_click"/);
    assert.match(out, /data-track-repo="worker"/);
    assert.match(out, /data-track-location="article"/);
  });

  it("adds sdk_platform_click tracking to /docs/<platform>/ anchors", () => {
    const out = addTrackingToArticleHtml('<a href="/docs/ios/">iOS SDK</a>');
    assert.match(out, /data-track="sdk_platform_click"/);
    assert.match(out, /data-track-platform="ios"/);
    assert.match(out, /data-track-location="article"/);
  });

  it("leaves already-tracked and unrelated anchors unchanged", () => {
    const input =
      '<a href="/docs/" data-track="docs_cta_click">Docs</a> <a href="https://sentry.io/pricing/">Sentry</a>';
    assert.equal(addTrackingToArticleHtml(input), input);
  });
});
