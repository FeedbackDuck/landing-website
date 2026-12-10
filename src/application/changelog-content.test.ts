import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SDK_VERSION, WORKER_MIN_FOR_SDK, WORKER_VERSION } from "../infrastructure/site-links.ts";
import {
  CHANGELOG_DESCRIPTION,
  COMPATIBILITY,
  codeParts,
  compareUrl,
  formatDate,
  LATEST_RELEASE,
  latestRelease,
  previousRelease,
  RELEASES,
  releaseId,
  releasesByDay,
  releaseUrl,
  versionsInSync,
} from "./changelog-content.ts";
import { buildAtomFeed, buildChangelogMarkdown, releaseHeading } from "./changelog-feed.ts";

const DASHES = /[–—]/;

describe("changelog content", () => {
  it("matches the version constants of the site", () => {
    assert.ok(versionsInSync());
    assert.equal(latestRelease("sdk").version, SDK_VERSION);
    assert.equal(latestRelease("worker").version, WORKER_VERSION);
    assert.equal(LATEST_RELEASE, RELEASES[0]);
  });

  it("lists releases newest first with unique anchors", () => {
    const ids = RELEASES.map((release) => releaseId(release));
    assert.equal(new Set(ids).size, ids.length);
    for (let index = 1; index < RELEASES.length; index += 1) {
      const newer = RELEASES[index - 1];
      const older = RELEASES[index];
      assert.ok(newer && older, "release exists");
      assert.ok(newer.date >= older.date, `${releaseId(older)} is out of order`);
    }
    assert.equal(releaseId({ component: "sdk", version: "3.2.0" }), "sdk-3-2-0");
  });

  it("keeps every release complete and in plain text", () => {
    for (const release of RELEASES) {
      const id = releaseId(release);
      assert.match(release.version, /^\d+\.\d+\.\d+$/, id);
      assert.match(release.date, /^\d{4}-\d{2}-\d{2}$/, id);
      assert.ok(release.title.length > 0 && release.summary.length > 0, id);
      assert.ok(release.highlights.length > 0, `${id} has highlights`);
      const text = [
        release.title,
        release.summary,
        ...release.highlights,
        release.upgrade ?? "",
      ].join(" ");
      assert.ok(!DASHES.test(text), `${id} uses an en or em dash`);
    }
  });

  it("states that SDK 3.2.0 needs the Worker floor", () => {
    const sdk = RELEASES.find(
      (release) => release.component === "sdk" && release.version === "3.2.0",
    );
    assert.ok(sdk, "SDK 3.2.0 is listed");
    assert.ok(sdk.breaking);
    assert.ok(sdk.upgrade?.includes(WORKER_MIN_FOR_SDK));
    assert.ok(
      COMPATIBILITY.some(
        (row) => row.worker.startsWith(WORKER_MIN_FOR_SDK) && row.status === "Current",
      ),
    );
  });

  it("builds GitHub release and compare links", () => {
    const sdk = latestRelease("sdk");
    assert.equal(releaseUrl(sdk), "https://github.com/FeedbackDuck/sdk/releases/tag/v3.3.0");
    assert.equal(previousRelease(sdk)?.version, "3.2.2");
    assert.equal(compareUrl(sdk), "https://github.com/FeedbackDuck/sdk/compare/v3.2.2...v3.3.0");
    const first = RELEASES.at(-1);
    assert.ok(first && compareUrl(first) === undefined, "the first release has no diff link");
  });

  it("groups releases by day and formats dates in a stable way", () => {
    const days = releasesByDay();
    assert.equal(
      days.reduce((sum, day) => sum + day.releases.length, 0),
      RELEASES.length,
    );
    assert.equal(new Set(days.map((day) => day.date)).size, days.length);
    assert.equal(formatDate("2026-12-08"), "Dec 8, 2026");
  });

  it("marks API names, routes, and keys as code, and nothing else", () => {
    const parts = codeParts(
      "Opt-in screen video with fields.video on iOS. POST /v2/uploads, then head() and RL_UPLOAD under video/.",
    );
    assert.deepEqual(
      parts.filter((part) => part.code).map((part) => part.text),
      ["fields.video", "POST /v2/uploads", "head()", "RL_UPLOAD", "video/"],
    );
    assert.equal(
      parts.map((part) => part.text).join(""),
      "Opt-in screen video with fields.video on iOS. POST /v2/uploads, then head() and RL_UPLOAD under video/.",
    );
    assert.ok(!parts.some((part) => part.code && part.text === "iOS"));
  });
});

describe("changelog feed", () => {
  it("builds the Markdown twin from the same data", () => {
    const md = buildChangelogMarkdown();
    assert.ok(md.startsWith("# "));
    assert.ok(md.includes(CHANGELOG_DESCRIPTION));
    for (const release of RELEASES) {
      assert.ok(md.includes(releaseHeading(release)), `${releaseId(release)} is in changelog.md`);
    }
    assert.ok(!DASHES.test(md));
  });

  it("builds a valid Atom feed with one entry per release", () => {
    const xml = buildAtomFeed();
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="utf-8"?>'));
    assert.ok(xml.includes('<feed xmlns="http://www.w3.org/2005/Atom">'));
    assert.equal(xml.match(/<entry>/g)?.length, RELEASES.length);
    assert.equal(xml.match(/<\/entry>/g)?.length, RELEASES.length);
    const ids = [...xml.matchAll(/<id>([^<]+)<\/id>/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, "every id is unique");
    assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/.test(xml), "every ampersand is escaped");
    assert.ok(xml.includes(`<updated>${LATEST_RELEASE.date}T00:00:00Z</updated>`));
  });
});
