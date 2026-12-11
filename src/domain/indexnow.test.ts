import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findCommittedKeyFiles, parseIndexNowKey } from "./indexnow.ts";

describe("indexnow key helpers", () => {
  it("returns null when INDEXNOW_KEY is unset or blank", () => {
    assert.equal(parseIndexNowKey({}), null);
    assert.equal(parseIndexNowKey({ INDEXNOW_KEY: "   " }), null);
  });

  it("accepts a valid 32-hex IndexNow key", () => {
    const key = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
    assert.equal(parseIndexNowKey({ INDEXNOW_KEY: ` ${key} ` }), key);
  });

  it("rejects malformed or path-traversal keys", () => {
    assert.throws(() => parseIndexNowKey({ INDEXNOW_KEY: "../etc/passwd" }));
    assert.throws(() => parseIndexNowKey({ INDEXNOW_KEY: "short" }));
    assert.throws(() => parseIndexNowKey({ INDEXNOW_KEY: "bad/key/value" }));
  });

  it("detects committed hex key files in public/", () => {
    assert.deepEqual(
      findCommittedKeyFiles([
        "robots.txt",
        "site.webmanifest",
        "a1b2c3d4e5f60718293a4b5c6d7e8f90.txt",
      ]),
      ["a1b2c3d4e5f60718293a4b5c6d7e8f90.txt"],
    );
    assert.deepEqual(findCommittedKeyFiles(["robots.txt", "_headers", "_redirects"]), []);
  });
});
