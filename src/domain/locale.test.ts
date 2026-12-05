import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getTextDirection, localizedHref } from "./locale.ts";

describe("locale domain", () => {
  it("returns ltr for English", () => {
    assert.equal(getTextDirection("en"), "ltr");
  });

  it("normalizes relative paths", () => {
    assert.equal(localizedHref("en", "/"), "/");
    assert.equal(localizedHref("en", "docs"), "/docs");
    assert.equal(localizedHref("en", "/privacy"), "/privacy");
  });
});
