import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";
import {
  DOCS_DESCRIPTION,
  type DocBlock,
  type DocCode,
  LEGACY_DOC_HASHES,
  PLATFORM_DOCS,
  type PlatformId,
  platformDoc,
  SDK_NEXT_STEPS,
} from "./docs-content.ts";
import { SITE_ROUTES } from "./site-map.ts";

const PLATFORM_IDS: readonly PlatformId[] = ["ios", "android", "flutter", "react-native"];
const ALLOWED_LANGS = new Set([
  "swift",
  "kotlin",
  "kts",
  "dart",
  "tsx",
  "json",
  "bash",
  "yaml",
  "xml",
]);
const ROUTE_PATHS = new Map(SITE_ROUTES.map((route) => [route.id, route.path]));

function allBlocks(id: PlatformId): readonly DocBlock[] {
  const doc = platformDoc(id);
  return [
    doc.install,
    doc.configure,
    doc.open,
    doc.triggers,
    doc.voice,
    doc.video,
    doc.permissions,
  ];
}

function allCode(id: PlatformId): readonly DocCode[] {
  return allBlocks(id).flatMap((block) => block.code);
}

function allText(id: PlatformId): string {
  return JSON.stringify(platformDoc(id));
}

describe("platform docs data", () => {
  it("has one entry for each of the four platforms", () => {
    assert.deepEqual(
      PLATFORM_DOCS.map((doc) => doc.id),
      PLATFORM_IDS,
    );
  });

  it("gives each md twin a unique 140 to 160 character description", () => {
    const descriptions = new Set<string>();
    for (const doc of PLATFORM_DOCS) {
      descriptions.add(doc.description);
      assert.ok(
        doc.description.length >= 140 && doc.description.length <= 160,
        `${doc.id} description has ${doc.description.length} characters`,
      );
    }
    assert.equal(descriptions.size, PLATFORM_DOCS.length);
    assert.ok(DOCS_DESCRIPTION.length >= 140 && DOCS_DESCRIPTION.length <= 160);
    assert.ok(!descriptions.has(DOCS_DESCRIPTION));
  });

  it("fills every section of every page", () => {
    for (const doc of PLATFORM_DOCS) {
      assert.ok(doc.intro.length > 0, `${doc.id} intro`);
      assert.ok(doc.requirements.length >= 3, `${doc.id} requirements`);
      assert.ok(doc.troubleshooting.length >= 4, `${doc.id} troubleshooting`);
      for (const block of allBlocks(doc.id)) {
        assert.ok(block.intro.length > 0, `${doc.id} block intro`);
      }
      assert.ok(doc.install.code.length > 0, `${doc.id} install code`);
      assert.ok(doc.configure.code.length > 0, `${doc.id} configure code`);
      assert.ok(doc.open.code.length > 0, `${doc.id} open code`);
      assert.ok(doc.triggers.code.length > 0, `${doc.id} trigger code`);
      assert.ok(doc.voice.code.length > 0, `${doc.id} voice code`);
      assert.ok(doc.video.code.length > 0, `${doc.id} video code`);
      assert.ok(JSON.stringify(doc.video).includes("90 days"), `${doc.id} video states 90 days`);
      assert.ok(doc.permissions.items.length > 0, `${doc.id} permission items`);
    }
  });

  it("uses only the Shiki languages the site loads", () => {
    for (const id of PLATFORM_IDS) {
      for (const snippet of allCode(id)) {
        assert.ok(ALLOWED_LANGS.has(snippet.lang), `${id}: ${snippet.title} uses ${snippet.lang}`);
        assert.ok(snippet.code.trim().length > 0, `${id}: ${snippet.title} is empty`);
      }
    }
  });

  it("points each page at routes that exist in the site map", () => {
    for (const doc of PLATFORM_DOCS) {
      assert.ok(ROUTE_PATHS.has(doc.routeId), `${doc.routeId} is not a route`);
      assert.ok(ROUTE_PATHS.has(doc.markdownRouteId), `${doc.markdownRouteId} is not a route`);
      assert.match(ROUTE_PATHS.get(doc.routeId) ?? "", /^\/docs\/[a-z-]+\/$/);
      assert.match(ROUTE_PATHS.get(doc.markdownRouteId) ?? "", /^\/docs\/[a-z-]+\.md$/);
    }
    const knownPaths = new Set(ROUTE_PATHS.values());
    for (const target of Object.values(LEGACY_DOC_HASHES)) {
      assert.ok(knownPaths.has(target), `legacy hash target ${target} is not a route`);
    }
  });

  it("redirects every old docs hash to the right platform page", () => {
    assert.deepEqual(LEGACY_DOC_HASHES, {
      "#sdks": "/docs/ios/",
      "#android-sdk": "/docs/android/",
      "#flutter": "/docs/flutter/",
      "#react-native": "/docs/react-native/",
      "#wrappers": "/docs/flutter/",
    });
  });

  it("links the next steps back to the shared setup anchors", () => {
    assert.deepEqual(
      SDK_NEXT_STEPS.map((step) => step.href),
      ["/docs/#self-host", "/docs/#github-app", "/docs/#apps-json"],
    );
  });

  it("never says MIT on a docs page", () => {
    for (const id of PLATFORM_IDS) {
      assert.ok(!/\bMIT\b/.test(allText(id)), `${id} mentions MIT`);
    }
    assert.ok(!/\bMIT\b/.test(DOCS_DESCRIPTION));
  });
});

describe("platform docs facts", () => {
  it("pins every install snippet to the one SDK release", () => {
    const ios = allCode("ios")
      .map((snippet) => snippet.code)
      .join("\n");
    assert.ok(ios.includes(`from: "${SDK_VERSION}"`));
    assert.ok(ios.includes(`from: ${SDK_VERSION}`));
    const flutter = allCode("flutter")
      .map((snippet) => snippet.code)
      .join("\n");
    assert.ok(flutter.includes(`ref: ${SDK_TAG}`));
    assert.ok(flutter.includes("path: flutter"));
    const rn = allCode("react-native")
      .map((snippet) => snippet.code)
      .join("\n");
    assert.ok(
      rn.includes(`releases/download/${SDK_TAG}/feedback-duck-react-native-${SDK_VERSION}.tgz`),
    );
    assert.ok(!rn.includes("npmjs"));
    const android = allCode("android")
      .map((snippet) => snippet.code)
      .join("\n");
    assert.ok(android.includes(`checkout ${SDK_TAG}`));
    assert.ok(android.includes(`com.eslamx.feedbackduck:sdk:${SDK_VERSION}`));
  });

  it("states the toolchain versions that the SDK build files require", () => {
    const android = platformDoc("android").requirements.join(" ");
    for (const token of ["minSdk 26", "compileSdk 36", "JDK 21", "9.2.1", "9.0.1", "2.2.10"]) {
      assert.ok(android.includes(token), `Android requirements miss ${token}`);
    }
    const flutter = platformDoc("flutter").requirements.join(" ");
    for (const token of ["3.44", "3.8", "17.0", "minSdk 26", "compileSdk 36", "JDK 17"]) {
      assert.ok(flutter.includes(token), `Flutter requirements miss ${token}`);
    }
    const rn = platformDoc("react-native").requirements.join(" ");
    for (const token of ["58", "0.88", "22.13", "iOS 17", "minSdk 26", "Expo Go does not work"]) {
      assert.ok(rn.includes(token), `React Native requirements miss ${token}`);
    }
    const ios = platformDoc("ios").requirements.join(" ");
    for (const token of ["iOS 17", "Swift 6"]) {
      assert.ok(ios.includes(token), `iOS requirements miss ${token}`);
    }
  });

  it("uses a base Worker URL with no path in every snippet", () => {
    for (const id of PLATFORM_IDS) {
      for (const snippet of allCode(id)) {
        assert.ok(
          !snippet.code.includes("feedback.example.com/"),
          `${id}: ${snippet.title} must not put a path on the endpoint`,
        );
      }
    }
  });

  it("keeps no v1 or v2 API name in the platform pages", () => {
    for (const id of PLATFORM_IDS) {
      const text = allText(id);
      for (const stale of ["isPublicRepo", "screenshots:", "/v1/", "SCREENSHOT_BASE_URL"]) {
        assert.ok(!text.includes(stale), `${id} still has ${stale}`);
      }
    }
  });

  it("names the permission keys on every page that supports voice", () => {
    const ios = allText("ios");
    assert.ok(ios.includes("NSMicrophoneUsageDescription"));
    assert.ok(ios.includes("NSSpeechRecognitionUsageDescription"));
    assert.ok(allText("android").includes("android.permission.RECORD_AUDIO"));
    const flutter = allText("flutter");
    assert.ok(flutter.includes("NSMicrophoneUsageDescription"));
    assert.ok(flutter.includes("android.permission.RECORD_AUDIO"));
    const rn = allText("react-native");
    assert.ok(rn.includes("NSMicrophoneUsageDescription"));
    assert.ok(rn.includes("android.permission.RECORD_AUDIO"));
  });

  it("tells wrapper users not to add a second host path", () => {
    for (const id of ["flutter", "react-native"] as const) {
      const text = allText(id);
      assert.ok(text.includes("attachOverlay"));
      assert.ok(text.includes("Do not add .feedbackDuck() or FeedbackDuckHost"));
    }
  });
});

describe("docs page sources", () => {
  const PAGE_FILES = [
    "../pages/docs.astro",
    "../pages/docs/ios.astro",
    "../pages/docs/android.astro",
    "../pages/docs/flutter.astro",
    "../pages/docs/react-native.astro",
    "../pages/docs/ios.md.ts",
    "../pages/docs/android.md.ts",
    "../pages/docs/flutter.md.ts",
    "../pages/docs/react-native.md.ts",
    "../components/SdkDocPage.astro",
    "../components/docs/CodeBlock.astro",
    "../components/docs/PlatformMark.astro",
  ] as const;

  it("ships every page, twin, and shared component", async () => {
    for (const file of PAGE_FILES) {
      const source = await readFile(new URL(file, import.meta.url), "utf8");
      assert.ok(source.length > 0, `${file} is empty`);
    }
  });

  it("has no pill or badge chip and no MIT label on a docs page", async () => {
    for (const file of PAGE_FILES) {
      const source = await readFile(new URL(file, import.meta.url), "utf8");
      assert.ok(!/rounded-full/.test(source), `${file} has a rounded-full chip`);
      assert.ok(!/\bbadge\b/i.test(source.replace(/\/\/.*$/gm, "")), `${file} mentions a badge`);
      assert.ok(!/\bMIT\b/.test(source.replace(/CC0|\/\/.*$/gm, "")), `${file} says MIT`);
    }
  });

  it("highlights code with the dual GitHub themes", async () => {
    const source = await readFile(
      new URL("../components/docs/CodeBlock.astro", import.meta.url),
      "utf8",
    );
    assert.ok(source.includes('light: "github-light"'));
    assert.ok(source.includes('dark: "github-dark"'));
    assert.ok(source.includes("defaultColor={false}"));
  });

  it("pins the Simple Icons version in the platform mark", async () => {
    const source = await readFile(
      new URL("../components/docs/PlatformMark.astro", import.meta.url),
      "utf8",
    );
    assert.match(source, /simple-icons@\d+\.\d+\.\d+/);
  });

  it("keeps the sub-pages on the docs nav entry", async () => {
    const source = await readFile(
      new URL("../components/SdkDocPage.astro", import.meta.url),
      "utf8",
    );
    assert.ok(source.includes('activeRoute="docs"'));
    assert.ok(source.includes("markdownPath="));
  });
});
