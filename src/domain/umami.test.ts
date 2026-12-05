import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_UMAMI_WEBSITE_ID,
  isValidUmamiWebsiteId,
  resolveUmamiWebsiteIdOrDefault,
} from "./umami.ts";

describe("umami domain", () => {
  it("accepts valid UUIDs", () => {
    assert.equal(isValidUmamiWebsiteId(DEFAULT_UMAMI_WEBSITE_ID), true);
    assert.equal(isValidUmamiWebsiteId("not-a-uuid"), false);
  });

  it("falls back to default website ID when override is missing or invalid", () => {
    assert.equal(resolveUmamiWebsiteIdOrDefault(undefined), DEFAULT_UMAMI_WEBSITE_ID);
    assert.equal(resolveUmamiWebsiteIdOrDefault("invalid"), DEFAULT_UMAMI_WEBSITE_ID);
    const custom = "11111111-2222-4333-8444-555555555555";
    assert.equal(resolveUmamiWebsiteIdOrDefault(custom), custom);
  });
});
