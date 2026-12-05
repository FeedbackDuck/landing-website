import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";

export interface ConfigOptionRow {
  readonly field: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly notes: string;
}

export interface ApiStatusRow {
  readonly status: string;
  readonly body: string;
  readonly meaning: string;
}

export interface MigrationRow {
  readonly v1: string;
  readonly v2: string;
}

export const GITHUB_APP_PERMISSIONS = [
  { scope: "Issues", access: "Read and write" },
  { scope: "Metadata", access: "Read-only" },
  { scope: "Webhooks", access: "Disabled" },
] as const;

export const WORKER_INSTALL_CMD = `git clone https://github.com/FeedbackDuck/worker.git
cd worker
bun install`;

export const GITHUB_APP_CMD = `# Personal account
bun run setup:github-app

# GitHub organization
bun run setup:github-app --org your-org`;

export const APPS_JSON_SAMPLE = `{
  "my-app-ios": {
    "repo": "your-org/my-app-ios",
    "enabled": true,
    "origins": []
  },
  "my-app-web": {
    "repo": "your-org/my-app-web",
    "enabled": true,
    "origins": ["https://app.example.com"]
  }
}`;

export const WRANGLER_ROUTE_SNIPPET = `{
  "vars": {
    "SCREENSHOT_BASE_URL": "https://feedback.example.com/v1/s/"
  },
  "routes": [
    { "pattern": "feedback.example.com", "custom_domain": true }
  ]
}`;

export const WORKER_SECRETS_DEPLOY_CMD = `echo <app-id> | bunx wrangler secret put GITHUB_APP_ID
bunx wrangler secret put GITHUB_APP_PRIVATE_KEY < .github-app.pkcs8.pem
./scripts/verify.sh && bunx wrangler deploy`;

export const ANDROID_INSTALL_CMD = `git submodule add https://github.com/FeedbackDuck/sdk feedback-duck-sdk
git -C feedback-duck-sdk checkout ${SDK_TAG}`;

export const ANDROID_GRADLE_SNIPPET = `// settings.gradle.kts
includeBuild("feedback-duck-sdk/android")

// app/build.gradle.kts
dependencies {
    implementation("com.eslamx.feedbackduck:sdk:${SDK_VERSION}")
}`;

export const SDK_CONFIG_FIELDS: readonly ConfigOptionRow[] = [
  {
    field: "appId",
    type: "String",
    defaultValue: "required",
    notes: "Allowlist key in apps.json. Matches ^[a-z0-9-]+$ up to 64 characters.",
  },
  {
    field: "appName",
    type: "String",
    defaultValue: "required",
    notes: "Host app label displayed in form copy and retry messages.",
  },
  {
    field: "endpoint",
    type: "URL / String",
    defaultValue: "required",
    notes:
      "Your Worker /v1/feedback endpoint. Must use https with a host, no user info, and no whitespace.",
  },
  {
    field: "publicRepo",
    type: "FeedbackDuckPublicRepo?",
    defaultValue: "nil",
    notes:
      "An owner/name slug for a public repository. Hides email and screenshot, shows the public warning, and offers the GitHub link.",
  },
  {
    field: "fields",
    type: "FeedbackDuckFields",
    defaultValue: ".default",
    notes:
      "Sets title, email, and screenshot to off, optional, or required. markup turns the screenshot editor on or off.",
  },
  {
    field: "types",
    type: "[FeedbackDuckTypeOption] / List",
    defaultValue: "Bug, Idea, Other",
    notes: "Ordered picker list. Set kind, label, and icon. Wire values stay bug, idea, and other.",
  },
  {
    field: "sounds",
    type: "FeedbackDuckSounds",
    defaultValue: "on, bundled",
    notes:
      "Sets enabled, open, and sent. Quack A plays on a bubble tap or a shake only. Quack B plays after a send. The silent switch and ringer mode apply.",
  },
  {
    field: "strings",
    type: "Map",
    defaultValue: "empty",
    notes: "Override map for any dotted key. Lookup: app map, app resource, then SDK default.",
  },
  {
    field: "bubble",
    type: "FeedbackDuckTrigger",
    defaultValue: ".beta",
    notes: "Controls the floating button trigger: off, beta (ON in TestFlight/debug), or on.",
  },
  {
    field: "shake",
    type: "FeedbackDuckTrigger",
    defaultValue: ".beta",
    notes: "Controls the shake trigger: off, beta, or on.",
  },
  {
    field: "bubbleBottomInset",
    type: "CGFloat / Dp",
    defaultValue: "100",
    notes: "Keeps the snapped floating bubble above bottom host app controls.",
  },
  {
    field: "branding",
    type: "Bool",
    defaultValue: "true",
    notes: "Controls only the 'Sent with Feedback Duck' footer line inside the form.",
  },
  {
    field: "theme",
    type: "FeedbackDuckTheme",
    defaultValue: ".default",
    notes: "Custom light and dark color tokens, card radii, and font overrides.",
  },
] as const;

export const API_REQUEST_SAMPLE = `{
  "v": 1,
  "appId": "my-app-ios",
  "reportId": "3f0c9a5e-6b21-4c0d-9e77-2a4b8d1c5e90",
  "installId": "kM3nQ7pR2sT8vW1xY4zA6B",
  "type": "bug",
  "title": "Filter resets after screen rotation",
  "message": "When I rotate the phone on the search tab, the active filter clears.",
  "diagnostics": {
    "platform": "ios",
    "osVersion": "18.2",
    "appVersion": "1.4.0",
    "build": "241",
    "locale": "en-US"
  }
}`;

export const API_STATUS_ROWS: readonly ApiStatusRow[] = [
  {
    status: "201",
    body: '{"ok":true,"reportId":"...","issueUrl":"..."}',
    meaning: "Issue created. issueUrl returns only for public repositories.",
  },
  {
    status: "400",
    body: '{"ok":false,"error":"invalid:message"}',
    meaning:
      "Schema violation (invalid:<field>), bad JSON (invalid_json), unknown key (unknown_key:<name>), or invalid screenshot.",
  },
  {
    status: "403",
    body: '{"ok":false,"error":"app_not_allowed"}',
    meaning:
      "Unknown or disabled appId (app_not_allowed), or a browser Origin not in the app's origins list (origin_not_allowed).",
  },
  {
    status: "404",
    body: '{"ok":false,"error":"not_found"}',
    meaning: "Request path is not /v1/feedback or a valid screenshot key.",
  },
  {
    status: "405",
    body: '{"ok":false,"error":"method_not_allowed"}',
    meaning:
      "Method is not POST or OPTIONS on /v1/feedback, or not GET or HEAD on /v1/s/ (the Allow header lists the valid methods).",
  },
  {
    status: "413",
    body: '{"ok":false,"error":"payload_too_large"}',
    meaning: "Text JSON body exceeds 16384 bytes, or full request exceeds 720896 bytes.",
  },
  {
    status: "429",
    body: '{"ok":false,"error":"rate_limited"}',
    meaning: "Limit hit (3 per 60s per installId or 20 per 60s per appId). Includes Retry-After.",
  },
  {
    status: "502",
    body: '{"ok":false,"error":"upstream_failed"}',
    meaning: "GitHub API call failed. Clients keep the local draft and retry later.",
  },
] as const;

/** Copied from the SDK CHANGELOG, 2.0.0 breaking changes. */
export const SDK_MIGRATION_ROWS: readonly MigrationRow[] = [
  {
    v1: "Public-repo flag set to true (iOS)",
    v2: 'publicRepo: FeedbackDuckPublicRepo(slug: "owner/name")',
  },
  {
    v1: "Public-repo flag set to true (Android)",
    v2: 'publicRepo = FeedbackDuckPublicRepo("owner/name")',
  },
  {
    v1: "Screenshot flag set to false (iOS)",
    v2: "fields: FeedbackDuckFields(screenshot: .off)",
  },
  {
    v1: "Screenshot flag set to false (Android)",
    v2: "fields = FeedbackDuckFields(screenshot = FeedbackDuckFieldMode.Off)",
  },
  {
    v1: "Deprecated iOS initializer",
    v2: "One initializer with grouped options",
  },
  {
    v1: "branding",
    v2: "branding (no change)",
  },
] as const;
