import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import {
  SDK_TAG,
  SDK_VERSION,
  SITE_ORIGIN,
  WORKER_MIN_FOR_SDK,
  WORKER_TAG,
  WORKER_VERSION,
} from "../infrastructure/site-links.ts";
import {
  AGENT_INSTALL_LABELS,
  AGENT_PROMPT,
  AGENT_SKILLS_DISCOVERY_SCHEMA,
  AGENT_URLS,
  ANDROID_DOCS_MD,
  buildAgentSkillsIndex,
  DOCS_MD,
  FLUTTER_DOCS_MD,
  IOS_DOCS_MD,
  LLMS_FULL_TXT,
  LLMS_TXT,
  REACT_NATIVE_DOCS_MD,
  SKILL_MD,
  SKILL_NAME,
  SKILLS_ADD_CMD,
} from "./agent-content.ts";
import { versionsInSync } from "./changelog-content.ts";
import {
  ANDROID_GRADLE_SNIPPET,
  ANDROID_INSTALL_CMD,
  APPS_JSON_SAMPLE,
  FLUTTER_CONFIG_SNIPPET,
  FLUTTER_INSTALL_SNIPPET,
  GITHUB_APP_CMD,
  OVERLAY_HOST_PATH_NOTE,
  OVERLAY_SUMMARY,
  REACT_NATIVE_CONFIG_SNIPPET,
  REACT_NATIVE_INSTALL_CMD,
  REACT_NATIVE_PLUGIN_SNIPPET,
  SDK_CONFIG_FIELDS,
  WORKER_INSTALL_CMD,
  WORKER_SECRETS_DEPLOY_CMD,
  WRANGLER_ROUTE_SNIPPET,
  WRAPPER_SNIPPETS,
} from "./docs-content.ts";
import { SDK_SNIPPETS } from "./home-content.ts";
import { buildHomeMarkdown } from "./home-markdown.ts";
import { SDK_MIGRATION_ROWS } from "./migration-content.ts";
import { SITE_ROUTES } from "./site-map.ts";

function parseFrontmatter(markdown: string): Record<string, string> {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(markdown);
  assert.ok(match, "SKILL.md must start with a YAML frontmatter block");
  const fields: Record<string, string> = {};
  for (const line of (match[1] ?? "").split("\n")) {
    const top = /^([a-z][a-z-]*):\s?(.*)$/.exec(line);
    if (top?.[1]) {
      fields[top[1]] = top[2] ?? "";
    }
  }
  return fields;
}

/** Shared setup commands. They must appear in the docs overview and in SKILL.md. */
const SHARED_COMMANDS: Record<string, string> = {
  WORKER_INSTALL_CMD,
  GITHUB_APP_CMD,
  APPS_JSON_SAMPLE,
  WRANGLER_ROUTE_SNIPPET,
  OVERLAY_SUMMARY,
  OVERLAY_HOST_PATH_NOTE,
};

/** SDK commands. They live on the platform pages and in SKILL.md, not on the docs overview. */
const PLATFORM_COMMANDS: Record<string, string> = {
  ANDROID_INSTALL_CMD,
  ANDROID_GRADLE_SNIPPET,
  FLUTTER_INSTALL_SNIPPET,
  FLUTTER_CONFIG_SNIPPET,
  REACT_NATIVE_INSTALL_CMD,
  REACT_NATIVE_PLUGIN_SNIPPET,
  REACT_NATIVE_CONFIG_SNIPPET,
  ...Object.fromEntries(SDK_SNIPPETS.map((snippet) => [snippet.title, snippet.code])),
  ...Object.fromEntries(WRAPPER_SNIPPETS.map((snippet) => [snippet.title, snippet.code])),
};

const HOME_MD = buildHomeMarkdown();

describe("agent content", () => {
  it("SKILL.md has valid frontmatter with name and description", () => {
    const fields = parseFrontmatter(SKILL_MD);
    assert.equal(fields.name, SKILL_NAME);
    assert.match(fields.name ?? "", /^[a-z0-9]+(-[a-z0-9]+)*$/);
    const description = fields.description ?? "";
    assert.ok(description.length > 0 && description.length <= 1024);
    assert.ok(!description.includes(": "), "plain YAML scalar must not contain ': '");
    assert.match(description, /Use this skill when/);
  });

  it("SKILL.md and the docs overview contain every shared setup command", () => {
    for (const [name, command] of Object.entries(SHARED_COMMANDS)) {
      assert.ok(SKILL_MD.includes(command), `SKILL_MD is missing ${name}`);
      assert.ok(DOCS_MD.includes(command), `DOCS_MD is missing ${name}`);
    }
    assert.ok(
      DOCS_MD.includes(WORKER_SECRETS_DEPLOY_CMD),
      "DOCS_MD is missing WORKER_SECRETS_DEPLOY_CMD",
    );
  });

  it("creates the D1 database before the deploy, in SKILL.md and in the docs", () => {
    for (const [name, text] of [
      ["SKILL_MD", SKILL_MD],
      ["DOCS_MD", DOCS_MD],
    ] as const) {
      const steps = [
        "d1 create feedback-duck",
        "database_id",
        "db:migrate:remote",
        "migrate:apps-json --remote",
        "secret put ENCRYPTION_KEY",
        "secret put DASHBOARD_PASSWORD",
        "./scripts/verify.sh && bunx wrangler deploy",
      ].map((step) => text.indexOf(step));
      assert.ok(!steps.includes(-1), `${name} has every step: ${steps}`);
      assert.deepEqual(
        steps,
        [...steps].sort((a, b) => a - b),
        `${name} order`,
      );
    }
    assert.match(SKILL_MD, /smoke test \(step A9\)/);
    assert.match(SKILL_MD, /### A9\. Smoke test/);
  });

  it("SKILL.md splits the secrets: the agent runs the GitHub lines, the user types the R2 token", () => {
    for (const line of WORKER_SECRETS_DEPLOY_CMD.split("\n")) {
      assert.ok(SKILL_MD.includes(line), `SKILL_MD is missing ${line}`);
    }
    const userStep = SKILL_MD.slice(SKILL_MD.indexOf("### A6."), SKILL_MD.indexOf("### A7."));
    const agentStep = SKILL_MD.slice(SKILL_MD.indexOf("### A8."), SKILL_MD.indexOf("### A9."));
    assert.match(userStep, /STOP and ask the user/);
    assert.match(userStep, /secret put R2_ACCESS_KEY_ID/);
    assert.match(userStep, /secret put R2_SECRET_ACCESS_KEY/);
    assert.match(userStep, /Never ask for the values in the chat/);
    assert.doesNotMatch(agentStep, /R2_/);
  });

  it("SKILL.md and llms-full.txt contain every SDK command", () => {
    for (const [name, command] of Object.entries(PLATFORM_COMMANDS)) {
      assert.ok(SKILL_MD.includes(command), `SKILL_MD is missing ${name}`);
    }
    for (const command of [
      ANDROID_INSTALL_CMD,
      ANDROID_GRADLE_SNIPPET,
      FLUTTER_INSTALL_SNIPPET,
      REACT_NATIVE_INSTALL_CMD,
      REACT_NATIVE_PLUGIN_SNIPPET,
    ]) {
      assert.ok(LLMS_FULL_TXT.includes(command), "llms-full.txt is missing an SDK command");
    }
  });

  it("each platform page twin holds its own install commands", () => {
    assert.ok(ANDROID_DOCS_MD.includes(ANDROID_INSTALL_CMD));
    assert.ok(ANDROID_DOCS_MD.includes(ANDROID_GRADLE_SNIPPET));
    assert.ok(FLUTTER_DOCS_MD.includes(FLUTTER_INSTALL_SNIPPET));
    assert.ok(REACT_NATIVE_DOCS_MD.includes(REACT_NATIVE_INSTALL_CMD));
    assert.ok(REACT_NATIVE_DOCS_MD.includes(REACT_NATIVE_PLUGIN_SNIPPET));
    assert.ok(IOS_DOCS_MD.includes("https://github.com/FeedbackDuck/sdk"));
    assert.ok(IOS_DOCS_MD.includes(`from: "${SDK_VERSION}"`));
    assert.ok(ANDROID_DOCS_MD.includes("enableEdgeToEdge()"));
    assert.ok(ANDROID_DOCS_MD.includes("FeedbackDuck.present(context)"));
  });

  it("SKILL.md keeps the human gates and safety rules", () => {
    assert.ok(SKILL_MD.includes("git ls-remote --tags https://github.com/FeedbackDuck/sdk"));
    assert.ok(SKILL_MD.includes("STOP and ask the user"));
    assert.ok(SKILL_MD.includes('Wait for one clear "yes"'));
    assert.ok(SKILL_MD.includes("enableEdgeToEdge()"));
    assert.ok(SKILL_MD.includes("FeedbackDuck.present(context)"));
  });

  it("agent prompt points at the published SKILL.md", () => {
    assert.equal(
      AGENT_PROMPT,
      "Add Feedback Duck in-app feedback to this app. Fetch https://feedbackduck.eslamx.com/SKILL.md and follow it.",
    );
  });

  it("labels the two install paths as Recommended and Alternative", () => {
    assert.equal(AGENT_INSTALL_LABELS.recommended, "Recommended");
    assert.equal(AGENT_INSTALL_LABELS.alternative, "Alternative");
    for (const text of [DOCS_MD]) {
      assert.ok(text.includes(`**${AGENT_INSTALL_LABELS.recommended}:**`));
      assert.ok(text.includes(`**${AGENT_INSTALL_LABELS.alternative}:**`));
      assert.ok(text.includes(AGENT_PROMPT));
      assert.ok(text.includes(SKILLS_ADD_CMD));
    }
  });

  it("llms.txt follows the spec and links only to known routes", () => {
    assert.ok(LLMS_TXT.startsWith("# "));
    assert.match(LLMS_TXT, /^> .+/m);
    for (const section of ["Docs", "Agent setup", "Contract", "Source repos"]) {
      assert.match(LLMS_TXT, new RegExp(`^## ${section}$`, "m"));
    }
    const knownPaths = new Set(SITE_ROUTES.map((route) => route.path));
    const links = [...LLMS_TXT.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1] ?? "");
    assert.ok(links.length > 0);
    for (const link of links) {
      const url = new URL(link);
      if (url.origin === SITE_ORIGIN) {
        assert.ok(knownPaths.has(url.pathname), `unknown site route in llms.txt: ${url.pathname}`);
      } else {
        assert.equal(url.hostname, "github.com", `unexpected external link: ${link}`);
      }
    }
  });

  it("llms.txt lists the four platform pages as Markdown twins", () => {
    for (const path of [
      "/docs/ios.md",
      "/docs/android.md",
      "/docs/flutter.md",
      "/docs/react-native.md",
    ]) {
      assert.ok(LLMS_TXT.includes(`${SITE_ORIGIN}${path}`), `llms.txt is missing ${path}`);
    }
  });

  it("llms-full.txt joins the docs, the platform pages, and the skill", () => {
    assert.ok(LLMS_FULL_TXT.startsWith(DOCS_MD));
    assert.ok(LLMS_FULL_TXT.endsWith(SKILL_MD));
    for (const twin of [IOS_DOCS_MD, ANDROID_DOCS_MD, FLUTTER_DOCS_MD, REACT_NATIVE_DOCS_MD]) {
      assert.ok(LLMS_FULL_TXT.includes(twin), "llms-full.txt is missing a platform page");
    }
    assert.ok(HOME_MD.startsWith("# Feedback Duck"));
  });

  it("agent-skills index matches the discovery schema and the SKILL.md digest", async () => {
    const index = await buildAgentSkillsIndex();
    assert.equal(index.$schema, AGENT_SKILLS_DISCOVERY_SCHEMA);
    assert.equal(index.skills.length, 1);
    const entry = index.skills[0];
    assert.equal(entry?.name, SKILL_NAME);
    assert.equal(entry?.url, `${SITE_ORIGIN}/SKILL.md`);
    const expected = createHash("sha256").update(SKILL_MD, "utf8").digest("hex");
    assert.equal(entry?.digest, `sha256:${expected}`);
  });
});

describe("SDK v3 content", () => {
  const V1_MARKERS = ["1.0.0", "isPublicRepo", "screenshots:"] as const;
  const CONTENT_MODULES = [
    "agent-content.ts",
    "docs-content.ts",
    "home-content.ts",
    "privacy-content.ts",
  ] as const;
  const AGENT_FILES: Record<string, string> = {
    SKILL_MD,
    DOCS_MD,
    HOME_MD,
    LLMS_TXT,
    LLMS_FULL_TXT,
    IOS_DOCS_MD,
    ANDROID_DOCS_MD,
    FLUTTER_DOCS_MD,
    REACT_NATIVE_DOCS_MD,
  };

  it("uses the version constants of the newest changelog entries", () => {
    assert.ok(versionsInSync(), "site-links.ts and changelog-content.ts disagree on a version");
    assert.match(SDK_VERSION, /^\d+\.\d+\.\d+$/);
    assert.equal(SDK_TAG, `v${SDK_VERSION}`);
    assert.equal(WORKER_TAG, `v${WORKER_VERSION}`);
    for (const text of [DOCS_MD, IOS_DOCS_MD]) {
      assert.ok(
        text.includes(WORKER_TAG) || text.includes(WORKER_MIN_FOR_SDK),
        "agent file names the Worker version",
      );
    }
  });

  it("keeps no v1 SDK API string in the built agent files", () => {
    for (const [name, text] of Object.entries(AGENT_FILES)) {
      for (const marker of V1_MARKERS) {
        assert.ok(!text.includes(marker), `${name} still contains ${marker}`);
      }
    }
    for (const text of [SKILL_MD, DOCS_MD]) {
      assert.ok(text.includes(SDK_TAG), `agent file is missing ${SDK_TAG}`);
    }
  });

  it("keeps no v1 SDK API string in the content modules", async () => {
    const { readFile } = await import("node:fs/promises");
    for (const file of CONTENT_MODULES) {
      const source = await readFile(new URL(`./${file}`, import.meta.url), "utf8");
      for (const marker of V1_MARKERS) {
        assert.ok(!source.includes(marker), `${file} still contains ${marker}`);
      }
    }
  });

  it("uses the v2 base URL and the upload contract in docs and skill files", () => {
    for (const token of [
      "POST /v2/feedback",
      "POST /v2/uploads",
      "multipart/form-data",
      "1,050,624",
      "MEDIA_BASE_URL",
      "R2_ACCOUNT_ID",
      "R2_ACCESS_KEY_ID",
      "uploads_not_configured",
      "feedback.v2.schema.json",
      "uploads.v2.schema.json",
      "fields.voice",
      "fields.video",
      "voice/",
      "video/",
      "90-day",
      "invalid:message",
      "missing:video",
      "415",
      "SpeechAnalyzer",
      "SpeechRecognizer",
      "NSMicrophoneUsageDescription",
      "NSSpeechRecognitionUsageDescription",
      "RECORD_AUDIO",
      "Audio Data",
      "Voice or sound recordings",
      "feedback.form.voice.attach",
      "feedback.preview.voice_note",
    ]) {
      assert.ok(DOCS_MD.includes(token), `DOCS_MD is missing ${token}`);
    }
    for (const token of [
      "MEDIA_BASE_URL",
      "voice/",
      "NSMicrophoneUsageDescription",
      "NSSpeechRecognitionUsageDescription",
      "RECORD_AUDIO",
      "Audio Data",
      "Voice or sound recordings",
      "Photos or Videos",
      "/v2/feedback",
      "R2_ACCOUNT_ID",
      "fields.video",
      "video/",
      "90 days",
    ]) {
      assert.ok(SKILL_MD.includes(token), `SKILL_MD is missing ${token}`);
    }
    // The upgrade table names the old 180-day retention on purpose. Skip that section.
    const upgradeStart = DOCS_MD.indexOf("### Upgrade from 3.1");
    const docsOutsideUpgrade =
      DOCS_MD.slice(0, upgradeStart) + DOCS_MD.slice(DOCS_MD.indexOf("### Upgrade from 2.x"));
    for (const [name, text] of Object.entries({
      DOCS_MD: docsOutsideUpgrade,
      SKILL_MD,
      LLMS_TXT,
    })) {
      assert.ok(
        !text.includes("180-day") && !text.includes("180 days"),
        `${name} still states 180 days`,
      );
      assert.ok(!text.includes("1,200,000"), `${name} still states the old multipart cap`);
    }
  });

  it("links the changelog and the uploads schema for agents", () => {
    for (const url of [
      AGENT_URLS.changelogMarkdown,
      AGENT_URLS.changelogFeed,
      AGENT_URLS.uploadsContract,
    ]) {
      assert.ok(LLMS_TXT.includes(url), `LLMS_TXT is missing ${url}`);
    }
    assert.ok(SKILL_MD.includes(AGENT_URLS.changelogMarkdown));
    assert.ok(DOCS_MD.includes(AGENT_URLS.uploadsContract));
    for (const text of [IOS_DOCS_MD, ANDROID_DOCS_MD, FLUTTER_DOCS_MD, REACT_NATIVE_DOCS_MD]) {
      assert.ok(text.includes("## Screen video"), "platform guide has the screen video section");
    }
  });

  it("keeps no stale v1 or v2 endpoint/env references in agent files", () => {
    const STALE_TERMS = [
      "/v1/feedback",
      "/v1/s/",
      "SCREENSHOT_BASE_URL",
      "2.1.0",
      "2.0.0",
    ] as const;
    for (const [name, text] of Object.entries(AGENT_FILES)) {
      for (const term of STALE_TERMS) {
        assert.ok(!text.includes(term), `${name} still contains stale term ${term}`);
      }
    }
  });

  it("shows the real v3 config and base URL in both SDK snippets", () => {
    for (const snippet of SDK_SNIPPETS) {
      for (const option of ["publicRepo", "fields", "types", "sounds", "strings", "voice"]) {
        assert.ok(snippet.code.includes(option), `${snippet.title} is missing ${option}`);
      }
      assert.ok(
        snippet.code.includes("https://feedback.example.com"),
        `${snippet.title} must use the base Worker URL`,
      );
      assert.ok(
        !snippet.code.includes("https://feedback.example.com/"),
        `${snippet.title} endpoint must not include a path`,
      );
      assert.ok(snippet.code.includes("Problem"), `${snippet.title} must rename Bug to Problem`);
      assert.ok(snippet.meta.includes(SDK_TAG), `${snippet.title} is missing ${SDK_TAG}`);
    }
  });

  it("documents the Flutter and React Native wrappers", () => {
    assert.ok(REACT_NATIVE_INSTALL_CMD.includes(`feedback-duck-react-native-${SDK_VERSION}.tgz`));
    assert.ok(REACT_NATIVE_INSTALL_CMD.includes(SDK_TAG));
    assert.ok(FLUTTER_INSTALL_SNIPPET.includes("path: flutter"));
    assert.ok(FLUTTER_INSTALL_SNIPPET.includes(`ref: ${SDK_TAG}`));
    assert.ok(!REACT_NATIVE_INSTALL_CMD.includes("npmjs"));
    for (const [name, text] of Object.entries({ DOCS_MD, SKILL_MD, HOME_MD })) {
      assert.ok(text.includes("Flutter"), `${name} names Flutter`);
      assert.ok(text.includes("React Native"), `${name} names React Native`);
    }
    for (const text of [DOCS_MD, SKILL_MD]) {
      assert.ok(text.includes("attachOverlay"), "states the attachOverlay API");
      assert.ok(text.includes("Use one host path only."), "states the one host path rule");
    }
    for (const marker of ["pubspec.yaml", "package.json", "app.json"]) {
      assert.ok(SKILL_MD.includes(marker), `SKILL_MD detects ${marker}`);
    }
  });

  it("documents the grouped config fields and the v2 to v3 migration table", () => {
    const fields = SDK_CONFIG_FIELDS.map((row) => row.field);
    for (const field of [
      "publicRepo",
      "fields",
      "types",
      "sounds",
      "strings",
      "previewPlacement",
    ]) {
      assert.ok(fields.includes(field), `config table is missing ${field}`);
    }
    assert.ok(!fields.includes("isPublicRepo"));
    assert.ok(!fields.includes("screenshots"));
    assert.ok(SDK_MIGRATION_ROWS.length > 0);
    assert.ok(SDK_MIGRATION_ROWS.some((row) => row.v3.includes("MEDIA_BASE_URL")));
    assert.ok(SDK_MIGRATION_ROWS.some((row) => row.v3.includes("fields.voice")));
    assert.ok(
      SDK_MIGRATION_ROWS.some(
        (row) => row.v3.includes("NSMicrophoneUsageDescription") && row.v3.includes("RECORD_AUDIO"),
      ),
    );
  });
});

describe("site identity", () => {
  it("config.ts literals match site-links.ts", async () => {
    const { readFile } = await import("node:fs/promises");
    const { SITE_DOMAIN } = await import("../infrastructure/site-links.ts");
    const source = await readFile(new URL("../infrastructure/config.ts", import.meta.url), "utf8");
    assert.ok(source.includes(`domain: "${SITE_DOMAIN}"`));
    assert.ok(source.includes(`dataDomains: "${SITE_DOMAIN}"`));
  });
});
