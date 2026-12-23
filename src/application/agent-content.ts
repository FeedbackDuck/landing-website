// Single source for every agent-readable file on the site:
// /SKILL.md, /llms.txt, /llms-full.txt, /index.md, /docs.md, and the agent-skills index.
// Build all text from the docs and home content constants. Do not copy command strings here.
import {
  CONTRACT_SCHEMA_PATH,
  REPO_LINKS,
  SDK_API_DOCS_URL,
  SDK_TAG,
  SDK_VERSION,
  SITE_ORIGIN,
  UPLOADS_SCHEMA_PATH,
  WORKER_MIN_FOR_SDK,
  WORKER_TAG,
} from "../infrastructure/site-links.ts";
import { CHANGELOG_FEED_PATH, CHANGELOG_MD_PATH } from "./changelog-feed.ts";
import {
  ANDROID_GRADLE_SNIPPET,
  ANDROID_INSTALL_CMD,
  API_REQUEST_SAMPLE,
  API_STATUS_ROWS,
  APPS_JSON_SAMPLE,
  CLOSE_SYNC_COMMANDS,
  D1_CREATE_CMD,
  D1_IMPORT_CMD,
  D1_MIGRATE_CMD,
  D1_SETUP_CMD,
  DASHBOARD_PASSWORD_CMD,
  DOCS_DESCRIPTION,
  type DocBlock,
  type DocCode,
  FLUTTER_CONFIG_SNIPPET,
  FLUTTER_INSTALL_SNIPPET,
  GITHUB_APP_CMD,
  GITHUB_APP_PERMISSIONS,
  MULTIPART_NOTE,
  OVERLAY_HOST_PATH_NOTE,
  OVERLAY_SNIPPETS,
  OVERLAY_SUMMARY,
  PLATFORM_DOCS,
  type PlatformDoc,
  platformDoc,
  R2_LIFECYCLE_CMD,
  R2_TOKEN_NOTE,
  R2_TOKEN_STEPS,
  REACT_NATIVE_CONFIG_SNIPPET,
  REACT_NATIVE_INSTALL_CMD,
  REACT_NATIVE_PLUGIN_SNIPPET,
  ROUTING_LEAD,
  ROUTING_TOPICS,
  SDK_CONFIG_FIELDS,
  SDK_NEXT_STEPS,
  UPLOAD_FLOW,
  UPLOAD_KINDS,
  UPLOADS_REQUEST_SAMPLE,
  UPLOADS_RESPONSE_SAMPLE,
  VAULT_KEY_CMD,
  VAULT_KEY_NOTE,
  VIDEO_ITEMS,
  VIDEO_STRING_KEYS,
  VIDEO_SUMMARY,
  VOICE_INPUT_ITEMS,
  VOICE_INPUT_SUMMARY,
  VOICE_STRING_KEYS,
  WORKER_INSTALL_CMD,
  WORKER_SECRETS_DEPLOY_CMD,
  WRANGLER_ROUTE_SNIPPET,
} from "./docs-content.ts";
import { SDK_PLATFORMS, SDK_SNIPPETS } from "./home-content.ts";
import { SDK_MIGRATION_ROWS, UPGRADE_32_ROWS, UPGRADE_32_STEPS } from "./migration-content.ts";
import { routePath } from "./site-map.ts";

export const SKILL_NAME = "feedback-duck";

export const SKILL_DESCRIPTION =
  "Add Feedback Duck in-app feedback to an iOS (SwiftUI), Android (Jetpack Compose), Flutter, " +
  "or React Native / Expo app. " +
  "A self-hosted Cloudflare Worker stores reports in D1 with a built-in triage Dashboard and fans out to GitHub, Linear, Jira Cloud, GitLab, and HMAC webhooks. " +
  "Use this skill when the user asks to add in-app feedback, bug reports, a feedback button, " +
  "shake to report, or Feedback Duck to a mobile app, or to self-host the Feedback Duck Worker.";

/** Absolute URL for a site route. */
export function siteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}

export const AGENT_URLS = {
  skill: siteUrl(routePath("skill")),
  llms: siteUrl(routePath("llms")),
  llmsFull: siteUrl(routePath("llmsFull")),
  homeMarkdown: siteUrl(routePath("homeMarkdown")),
  docsMarkdown: siteUrl(routePath("docsMarkdown")),
  agentSkillsIndex: siteUrl(routePath("agentSkillsIndex")),
  home: siteUrl(routePath("home")),
  docs: siteUrl(routePath("docs")),
  privacy: siteUrl(routePath("privacy")),
  contract: siteUrl(CONTRACT_SCHEMA_PATH),
  uploadsContract: siteUrl(UPLOADS_SCHEMA_PATH),
  changelog: siteUrl(routePath("changelog")),
  changelogMarkdown: siteUrl(CHANGELOG_MD_PATH),
  changelogFeed: siteUrl(CHANGELOG_FEED_PATH),
} as const;

/** The one line a user copies into Claude Code, Codex, or Cursor. */
export const AGENT_PROMPT = `Add Feedback Duck in-app feedback to this app. Fetch ${AGENT_URLS.skill} and follow it.`;

/** Installs the same skill into the agent's skills folder from the SDK repository. */
export const SKILLS_ADD_CMD = "npx skills add FeedbackDuck/sdk";

/** Labels for the two install paths. Keep one source for the page and the Markdown files. */
export const AGENT_INSTALL_LABELS = {
  recommended: "Recommended",
  alternative: "Alternative",
} as const;

const SDK_TAGS_CMD = `git ls-remote --tags ${REPO_LINKS.sdk}`;
const SMOKE_CMD = "ENDPOINT=https://<your-domain>/v2/feedback APP_ID=<app-id> ./scripts/smoke.sh";
const PRIVATE_FORK_CMD = `git remote rename origin upstream
gh repo create <owner>/feedback-duck-worker --private --source=. --remote=origin`;

// The agent runs the non-interactive lines. The user types the R2 token values into the
// wrangler prompts in their own terminal (SKILL.md step A6), so the agent never sees them.
const isR2SecretLine = (line: string) => line.includes("secret put R2_");
const AGENT_SECRETS_DEPLOY_CMD = WORKER_SECRETS_DEPLOY_CMD.split("\n")
  .filter((line) => !isR2SecretLine(line))
  .join("\n");
const R2_SECRET_CMD = WORKER_SECRETS_DEPLOY_CMD.split("\n").filter(isR2SecretLine).join("\n");

const iosSnippet = SDK_SNIPPETS[0];
const androidSnippet = SDK_SNIPPETS[1];

function fence(code: string, lang = ""): string {
  return `\`\`\`${lang}\n${code}\n\`\`\``;
}

function table(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const escapeCell = (cell: string) => cell.replaceAll("|", "\\|");
  const head = `| ${headers.join(" | ")} |`;
  const rule = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`);
  return [head, rule, ...body].join("\n");
}

const PERMISSIONS_TABLE = table(
  ["Permission", "Access"],
  GITHUB_APP_PERMISSIONS.map((perm) => [perm.scope, perm.access]),
);

const CONFIG_TABLE = table(
  ["Field", "Type", "Default", "Notes"],
  SDK_CONFIG_FIELDS.map((row) => [
    `\`${row.field}\``,
    row.type,
    `\`${row.defaultValue}\``,
    row.notes,
  ]),
);

const STATUS_TABLE = table(
  ["Status", "Body", "Meaning"],
  API_STATUS_ROWS.map((row) => [row.status, `\`${row.body}\``, row.meaning]),
);

const UPLOAD_KINDS_TABLE = table(
  ["Kind", "Content type", "Size", "Checks", "R2 key"],
  UPLOAD_KINDS.map((row) => [
    `\`${row.kind}\``,
    `\`${row.contentType}\``,
    row.size,
    row.duration,
    `\`${row.key}\``,
  ]),
);

const UPLOAD_FLOW_LIST = UPLOAD_FLOW.map(
  (step) => `${step.step}. \`${step.request}\`: ${step.text}`,
).join("\n");

const UPGRADE_32_TABLE = table(
  ["SDK 3.1", `SDK ${SDK_VERSION}`],
  UPGRADE_32_ROWS.map((row) => [row.before, row.after]),
);

const UPGRADE_32_LIST = UPGRADE_32_STEPS.map((step, index) => `${index + 1}. ${step}`).join("\n");

const R2_TOKEN_LIST = R2_TOKEN_STEPS.map((step, index) => `${index + 1}. ${step}`).join("\n");

const VIDEO_LIST = VIDEO_ITEMS.map((item) => `- **${item.label}.** ${item.text}`).join("\n");

const VIDEO_STRING_KEYS_TABLE = table(
  ["Key", "English default"],
  VIDEO_STRING_KEYS.map((row) => [`\`${row.key}\``, row.english]),
);

const MIGRATION_TABLE = table(
  ["v2.x", "v3.0.0"],
  SDK_MIGRATION_ROWS.map((row) => [row.v2, row.v3]),
);

const VOICE_INPUT_LIST = VOICE_INPUT_ITEMS.map((item) => `- **${item.label}.** ${item.text}`).join(
  "\n",
);

const VOICE_STRING_KEYS_TABLE = table(
  ["Key", "English default"],
  VOICE_STRING_KEYS.map((row) => [`\`${row.key}\``, row.english]),
);

const OVERLAY_SNIPPETS_MD = OVERLAY_SNIPPETS.map(
  (snippet) =>
    `#### ${snippet.title} (${snippet.meta})\n\n${fence(
      snippet.code,
      snippet.title.startsWith("iOS") ? "swift" : "kotlin",
    )}`,
).join("\n\n");

const AGENT_SETUP_MD = `## Install with your AI agent

Claude Code, OpenAI Codex, Cursor, and Google Antigravity can read the skill.

**${AGENT_INSTALL_LABELS.recommended}:** paste this line into your coding agent:

${fence(AGENT_PROMPT, "text")}

**${AGENT_INSTALL_LABELS.alternative}:** install the Feedback Duck skill into your agent:

${fence(SKILLS_ADD_CMD, "bash")}

The agent reads [SKILL.md](${AGENT_URLS.skill}). It shows you a plan and waits for your "yes" before it changes files.`;

function codeBlocksMd(blocks: readonly DocCode[]): string {
  return blocks
    .map(
      (block) =>
        `#### ${block.title}${block.meta ? ` (${block.meta})` : ""}\n\n${fence(block.code, block.lang)}`,
    )
    .join("\n\n");
}

function docBlockMd(heading: string, block: DocBlock): string {
  const parts = [`## ${heading}`, block.intro];
  if (block.code.length > 0) {
    parts.push(codeBlocksMd(block.code));
  }
  if (block.notes && block.notes.length > 0) {
    parts.push(block.notes.map((note) => `- ${note}`).join("\n"));
  }
  return parts.join("\n\n");
}

/** Markdown twin of one SDK sub-page. It uses the same data as SdkDocPage.astro. */
export function platformDocMd(doc: PlatformDoc): string {
  const permissionParts = [
    "## Permissions and privacy",
    doc.permissions.intro,
    ...(doc.permissions.code.length > 0 ? [codeBlocksMd(doc.permissions.code)] : []),
    doc.permissions.items.map((item) => `- **${item.label}.** ${item.text}`).join("\n"),
  ];
  const troubleRows = table(
    ["Problem", "Fix"],
    doc.troubleshooting.map((row) => [row.problem, row.fix]),
  );
  const nextSteps = SDK_NEXT_STEPS.map(
    (step) => `- [${step.label}](${siteUrl(step.href)}): ${step.text}`,
  ).join("\n");
  const otherGuides = PLATFORM_DOCS.filter((entry) => entry.id !== doc.id)
    .map((entry) => `[${entry.name}](${siteUrl(routePath(entry.markdownRouteId))})`)
    .join(", ");

  return `# ${doc.name} SDK

> ${doc.description}

${doc.intro}

- HTML version: ${siteUrl(routePath(doc.routeId))}
- Overview and shared setup: ${AGENT_URLS.docsMarkdown}
- SDK version: ${SDK_TAG} (needs Worker ${WORKER_MIN_FOR_SDK} or later)
- Changelog: ${AGENT_URLS.changelogMarkdown}

## Requirements

${doc.requirements.map((item) => `- ${item}`).join("\n")}

${docBlockMd("Install", doc.install)}

${docBlockMd("Configure", doc.configure)}

${docBlockMd("Open the feedback form", doc.open)}

${docBlockMd("Bubble, shake, and overlay", doc.triggers)}

${docBlockMd("Voice input", doc.voice)}

${docBlockMd("Screen video", doc.video)}

${permissionParts.join("\n\n")}

## Troubleshooting

${troubleRows}

## Next steps

${nextSteps}

All config options are in the config table in ${AGENT_URLS.docsMarkdown}. Every string key is in ${SDK_API_DOCS_URL}. Other platforms: ${otherGuides}.
`;
}

export const IOS_DOCS_MD = platformDocMd(platformDoc("ios"));
export const ANDROID_DOCS_MD = platformDocMd(platformDoc("android"));
export const FLUTTER_DOCS_MD = platformDocMd(platformDoc("flutter"));
export const REACT_NATIVE_DOCS_MD = platformDocMd(platformDoc("react-native"));

const PLATFORM_DOCS_MD = [IOS_DOCS_MD, ANDROID_DOCS_MD, FLUTTER_DOCS_MD, REACT_NATIVE_DOCS_MD];

const PLATFORM_GUIDE_LIST = PLATFORM_DOCS.map(
  (doc) =>
    `- [${doc.name}](${siteUrl(routePath(doc.markdownRouteId))}): ${doc.tagline} (HTML: ${siteUrl(routePath(doc.routeId))})`,
).join("\n");

export const DOCS_MD = `# Feedback Duck documentation

> ${DOCS_DESCRIPTION}

Feedback Duck runs inside your own Cloudflare account and writes directly to your GitHub repositories.

- HTML version: ${AGENT_URLS.docs}
- Agent skill: ${AGENT_URLS.skill}
- Contract schemas: ${AGENT_URLS.contract} and ${AGENT_URLS.uploadsContract}
- Versions: SDK ${SDK_TAG}, Worker ${WORKER_TAG}. Changelog: ${AGENT_URLS.changelogMarkdown}

## SDK guides

Pick your platform. Each guide has requirements, install, configure, voice input, screen video, permissions, and troubleshooting. [FeedbackDuck/sdk](${REPO_LINKS.sdk}) supports ${SDK_PLATFORMS}. The Flutter and React Native / Expo wrappers open the same native UI. You must pass your own HTTPS Worker URL.

${PLATFORM_GUIDE_LIST}

${AGENT_SETUP_MD}

## 1. Self-host the Cloudflare Worker

Use [Deploy to Cloudflare](${REPO_LINKS.deployUrl}) or clone [FeedbackDuck/worker](${REPO_LINKS.worker}) directly. The Worker uses a \`SHOTS\` R2 bucket, an R2 API token for signed uploads, and Cloudflare rate limits. Keep \`workers_dev\` off and attach your own custom domain.

Clone and install dependencies (Bun and Wrangler):

${fence(WORKER_INSTALL_CMD, "bash")}

Attach a custom domain in \`wrangler.jsonc\` (\`workers_dev: false\`):

${fence(WRANGLER_ROUTE_SNIPPET, "jsonc")}

Configure R2 lifecycle rules that cover \`shots/\`, \`voice/\`, and \`video/\` (or the whole bucket) with a 90-day expiry. Upload secrets and deploy after steps 2 and 3.

${fence(R2_LIFECYCLE_CMD, "bash")}

### Create the R2 API token (Worker ${WORKER_MIN_FOR_SDK} and later)

SDK ${SDK_VERSION} puts media files straight into R2 through signed URLs. The Worker signs them with an R2 token that can only read and write your media bucket.

${R2_TOKEN_LIST}

${R2_TOKEN_NOTE}

## 2. Create your GitHub App

Run the manifest helper inside the Worker repository. It opens GitHub in your browser, converts the private key to PKCS#8 with mode \`0600\`, and prints the exact \`wrangler secret put\` commands without printing the key.

${fence(GITHUB_APP_CMD, "bash")}

Minimum GitHub App permissions:

${PERMISSIONS_TABLE}

Install the created GitHub App on each repository or organization that receives feedback.

## 3. Configure apps.json

Copy \`apps.example.json\` to \`apps.json\`. The file is gitignored, so your private repository list stays out of git by default. Keep your fork private before you run \`git add -f apps.json\`.

${fence(APPS_JSON_SAMPLE, "json")}

- **appId is a public key.** Use lowercase letters, digits, and hyphens up to 64 characters. Do not store secrets in appId.
- **Native vs browser origins.** Native mobile apps send no Origin header. List allowed HTTPS origins only for web apps.
- **Instant kill switch.** Set \`"enabled"\` to \`false\` and redeploy to reject reports with 403 \`app_not_allowed\`.

### Create the D1 database

The Dashboard keeps every report in your D1 database. Do this before you deploy:

${fence(D1_SETUP_CMD, "bash")}

${VAULT_KEY_NOTE}

### Deploy

Upload secrets, verify, and deploy. Use the App ID that the helper printed in step 2:

${fence(WORKER_SECRETS_DEPLOY_CMD, "bash")}

Save \`.github-app.pkcs8.pem\` in your password manager, then delete it. Verify your route with \`scripts/smoke.sh\`.

## Routing rules and GitHub close sync

${ROUTING_LEAD}

${ROUTING_TOPICS.map((topic) => `- **${topic.title}.** ${topic.body}`).join("\n")}

Optional: turn on GitHub close sync.

${fence(CLOSE_SYNC_COMMANDS, "bash")}

## SDK config options

All four SDKs share one config. The names are the same on every platform. The platform guides show the exact syntax.

${CONFIG_TABLE}

The config uses grouped options: \`fields\`, \`types\`, \`sounds\`, \`strings\`, and \`publicRepo\`. There are no flat flags. \`voice\` and \`video\` accept \`off\` (default) or \`optional\`. Read every string key in ${SDK_API_DOCS_URL}.

### Public repositories

Set \`publicRepo\` with an \`owner/name\` slug. The form hides email, screenshot, voice, and screen video. The preview shows a public warning. With a valid slug, it also shows a "Post with my GitHub account" link and notes that the screenshot is not included. After a delivered send, the thanks step shows "View on GitHub" only when the Worker returns an \`issueUrl\` with https and host \`github.com\`.

### Voice input

${VOICE_INPUT_SUMMARY}

${VOICE_INPUT_LIST}

Voice string keys (Android replaces \`.\` with \`_\`):

${VOICE_STRING_KEYS_TABLE}

### Screen video

${VIDEO_SUMMARY}

${VIDEO_LIST}

Screen video string keys (Android replaces \`.\` with \`_\`):

${VIDEO_STRING_KEYS_TABLE}

### Host-less overlay for UIKit and Android Views

${OVERLAY_SUMMARY}

${OVERLAY_HOST_PATH_NOTE}

### Upgrade from 3.1 to ${SDK_VERSION}

The app config needs no change. The wire format changes, so the Worker must run ${WORKER_MIN_FOR_SDK} or later with the R2 token. Always upgrade the Worker first.

${UPGRADE_32_LIST}

${UPGRADE_32_TABLE}

### Upgrade from 2.x to 3.0

v3.0.0 was a clean breaking release with no fallback aliases. Update your Worker and SDK config together.

${MIGRATION_TABLE}

## 4. API contract v2

A report is JSON on \`POST /v2/feedback\`. Files never pass through the Worker. The client asks \`POST /v2/uploads\` for signed URLs and puts each file straight into R2. Media routes are \`/v2/s/\`, \`/v2/a/\`, and \`/v2/v/\`. Schemas: ${AGENT_URLS.contract} and ${AGENT_URLS.uploadsContract}

One report with media takes three calls:

${UPLOAD_FLOW_LIST}

File kinds for \`POST /v2/uploads\`:

${UPLOAD_KINDS_TABLE}

Upload request (\`POST /v2/uploads\`, JSON):

${fence(UPLOADS_REQUEST_SAMPLE, "json")}

Upload response (201, one signed PUT per file):

${fence(UPLOADS_RESPONSE_SAMPLE, "json")}

Report with media IDs (\`POST /v2/feedback\`, JSON):

${fence(API_REQUEST_SAMPLE, "json")}

HTTP status responses:

${STATUS_TABLE}

${MULTIPART_NOTE}
`;

export const SKILL_MD = `---
name: ${SKILL_NAME}
description: ${SKILL_DESCRIPTION}
license: MIT
metadata:
  homepage: ${AGENT_URLS.home}
  source: ${REPO_LINKS.sdk}
---

# Feedback Duck integration

## Goal

Add Feedback Duck to this app. Users send a bug report, an idea, or other feedback from inside the app. A self-hosted Cloudflare Worker turns each report into a GitHub issue.

**Definition of done:** a test report from a debug build of this app becomes a GitHub issue in the target repository.

Feedback Duck has three parts:

1. The Worker (${REPO_LINKS.worker}). It runs in the user's own Cloudflare account.
2. A GitHub App. The Worker uses it to create issues.
3. The SDK (${REPO_LINKS.sdk}) for iOS (SwiftUI), Android (Jetpack Compose), Flutter, and React Native / Expo.

## Before you start

1. Do the "Detect" steps below. Read files only. Change nothing.
2. Show the user a numbered checklist of the changes you plan. Name each file, each command, and each step that the user must do.
3. Wait for one clear "yes". Do not change files or run write commands before that.

## Detect

### Platform

- **iOS, SwiftPM package:** \`Package.swift\` at the root, no app project.
- **iOS, XcodeGen:** \`project.yml\` next to a generated \`.xcodeproj\`. Edit \`project.yml\`, never the generated project.
- **iOS, Xcode project:** \`.xcodeproj\` without \`project.yml\`.
- **Android:** \`settings.gradle.kts\` and \`app/build.gradle.kts\` (Gradle Kotlin DSL). For Groovy DSL, convert the snippets to Groovy.
- **Flutter:** \`pubspec.yaml\` with a \`flutter:\` dependency, plus a \`lib/\` folder. The wrapper goes in \`pubspec.yaml\`, not in the iOS or Android project.
- **React Native / Expo:** \`package.json\` with \`expo\` or \`react-native\`. An \`app.json\` or \`app.config.ts\` with an \`expo\` block means Expo. Install the config plugin there.
- **Both or several apps:** handle each app as a separate part. Each app gets its own \`appId\`.
- **Other platforms** (web, native desktop): STOP and tell the user that the SDK supports iOS, Android, Flutter, and React Native / Expo now. The Worker accepts any client that follows the contract.

### Existing integration

Search the code for \`import FeedbackDuck\`, \`FeedbackDuck.configure\`, \`.feedbackDuck()\`, \`FeedbackDuckHost\`, \`com.eslamx.feedbackduck\`, \`feedback-duck-sdk\`, \`package:feedback_duck\`, \`feedback_duck:\`, and \`@feedback-duck/react-native\`.

- Add only the missing parts.
- Never replace or reconfigure a working setup.
- Keep the existing \`appId\` and endpoint.

### Worker endpoint

Ask the user: "Do you already have a deployed Feedback Duck Worker? If yes, send the base Worker URL (https://<your-domain>) and the appId for this app."

- **Yes:** check that the app exists in that Worker (ask the user to look in the Dashboard, or in \`apps.json\` before version 5). Ask which Worker version runs there. SDK ${SDK_VERSION} needs Worker ${WORKER_MIN_FOR_SDK} or later with the R2 token. For an older Worker, first upgrade the user's Worker copy: follow \`UPGRADING.md\` in the Worker repository, and do step A6 if the R2 token is missing. Then skip the rest of Part A and go to the part for this platform: B (iOS), C (Android), D (Flutter), or E (React Native / Expo).
- **No:** do Part A first.

## Rules

- **Do not pin versions from memory.** Find the latest SDK tag with \`${SDK_TAGS_CMD}\`. Use that tag in place of \`${SDK_TAG}\` (and the version without "v" in place of \`${SDK_VERSION}\`) in the snippets below.
- **Never read or print secrets.** Do not open, print, or copy \`.env\`, \`.dev.vars\`, the \`.pem\` key file, or any token. Pipe the key file straight into \`wrangler secret put\`.
- **Never commit secrets.** Do not commit \`.env\`, \`.dev.vars\`, or any \`.pem\` file.
- **Keep the Worker fork private.** \`apps.json\` lists the user's repositories.
- **The endpoint is required.** Pass the base Worker URL (\`https://<your-domain>\`), not a full path. The SDK posts to \`<endpoint>/v2/feedback\`. It must be an \`https\` URL with a host, no user info, and no whitespace. A bad endpoint disables the SDK and logs one error.
- **Public repositories.** Set \`publicRepo\` with an \`owner/name\` slug. The SDK hides email, screenshot, voice, and screen video on the device and shows the public warning.
- **Ask before each human step.** When a step says "STOP and ask the user", stop, tell the user exactly what to do, and wait for "done".
- **Use one host path.** Add the SwiftUI modifier \`.feedbackDuck()\`, the Compose \`FeedbackDuckHost\`, or \`attachOverlay\`, never both. Two paths draw two bubbles. The Flutter and React Native wrappers call \`attachOverlay\` themselves, so do not add the root modifier in those apps.
- **Install the wrappers from the SDK repository.** Flutter uses a Git dependency with \`path: flutter\`. React Native / Expo uses the GitHub release tarball. There is no pub.dev package and no npm registry package.

## Part A: Self-host the Worker

Requirements: Bun, git, a Cloudflare account, and a domain on Cloudflare for the Worker (for example \`feedback.example.com\`).

### A1. Clone and install

Ask the user if they used the Deploy to Cloudflare button. If yes, clone their copy of the Worker in place of \`FeedbackDuck/worker\`, then run \`bun install\`. Otherwise run:

${fence(WORKER_INSTALL_CMD, "bash")}

Keep the copy private. Ask the user for the GitHub owner, then run:

${fence(PRIVATE_FORK_CMD, "bash")}

### A2. Log in to Cloudflare

STOP and ask the user: run \`bunx wrangler login\` in their own terminal and approve it in the browser. Or the user sets \`CLOUDFLARE_API_TOKEN\` in their own shell. Never ask the user to paste a token into the chat. Check the result with \`bunx wrangler whoami\`.

### A3. Create the GitHub App

${fence(GITHUB_APP_CMD, "bash")}

The helper registers a private GitHub App with these permissions:

${PERMISSIONS_TABLE}

- STOP and ask the user: confirm the App creation in the browser window that the helper opens.
- STOP and ask the user: install the new App on each target repository (GitHub > Settings > Developer settings > GitHub Apps > the App > Install App).

The helper writes \`.github-app.pkcs8.pem\` with mode \`0600\` and prints the App ID. Do not open the \`.pem\` file.

### A4. Configure apps.json

Run \`cp apps.example.json apps.json\`. Then add one entry for each app:

${fence(APPS_JSON_SAMPLE, "json")}

- \`appId\` (the key) is public. Use lowercase letters, digits, and hyphens, up to 64 characters.
- \`repo\` is the GitHub repository that gets the issues.
- Native apps send no Origin header. Keep \`origins\` empty for them.
- \`apps.json\` is gitignored. Commit it with \`git add -f apps.json\` only in the private fork.

### A5. Set the custom domain

Ask the user for the domain. Add the route, set \`MEDIA_BASE_URL\` (origin only), and set \`R2_ACCOUNT_ID\` and \`R2_BUCKET_NAME\` in \`wrangler.jsonc\`. \`bunx wrangler whoami\` prints the account ID. The account ID is not a secret.

${fence(WRANGLER_ROUTE_SNIPPET, "jsonc")}

Keep \`workers_dev\` and \`preview_urls\` false.

### A6. Create the R2 bucket and the R2 token

The Deploy to Cloudflare button creates the bucket. For a manual clone, create it and add the 90-day expiry rules for \`shots/\`, \`voice/\`, and \`video/\` (or the whole bucket). Check the flags with \`bunx wrangler r2 bucket lifecycle add --help\` first.

${fence(R2_LIFECYCLE_CMD, "bash")}

STOP and ask the user to create the R2 API token. The Worker signs media upload URLs with it.

${R2_TOKEN_LIST}

Then the user runs these two commands in their own terminal and types each value at the prompt. Never ask for the values in the chat.

${fence(R2_SECRET_CMD, "bash")}

Wait for "done". ${R2_TOKEN_NOTE}

### A7. Create the D1 database

The database keeps the reports, the apps, and the routing rules for the Dashboard.

${fence(D1_CREATE_CMD, "bash")}

Put the returned \`database_id\` into \`wrangler.jsonc\` under \`d1_databases[0]\`. The ID is not a secret. Then create the tables:

${fence(D1_MIGRATE_CMD, "bash")}

Import the apps of A4, and set the vault key:

${fence(`${D1_IMPORT_CMD}\n${VAULT_KEY_CMD}`, "bash")}

Tell the user: ${VAULT_KEY_NOTE}

STOP and ask the user: run this command in their own terminal and type a new Dashboard password at the prompt. Never ask for the password in the chat. Wait for "done".

${fence(DASHBOARD_PASSWORD_CMD, "bash")}

### A8. Set secrets, verify, and deploy

STOP and ask the user: save the key file \`.github-app.pkcs8.pem\` in a password manager. Do not read the file yourself. Wait for "done".

Then run this. Replace \`<app-id>\` with the App ID that the helper printed. The App ID is not a secret.

${fence(AGENT_SECRETS_DEPLOY_CMD, "bash")}

STOP and ask the user: confirm that the key is in the password manager. Then delete the key file with \`rm .github-app.pkcs8.pem\`.

### A9. Smoke test

${fence(SMOKE_CMD, "bash")}

Expect \`status: 201\` and \`smoke passed\`. A new issue appears in the target repository.

### A10. Commit the Worker config

Commit \`wrangler.jsonc\` and \`apps.json\` (with \`git add -f apps.json\`) to the private fork and push. Never commit the \`.pem\` file.

## Part B: iOS SDK

Requirements: iOS 17 or later, Swift 6.

### B1. Install the package

Package URL: \`${REPO_LINKS.sdk}\`. Product: \`FeedbackDuck\`. Use the latest tag from the Rules section.

- **XcodeGen:** add the package to \`project.yml\` and the app target, then run \`xcodegen generate\`:

${fence(
  `packages:
  FeedbackDuck:
    url: ${REPO_LINKS.sdk}
    from: <latest-version>

targets:
  YourApp:
    dependencies:
      - package: FeedbackDuck`,
  "yaml",
)}

- **SwiftPM package:** add \`.package(url: "${REPO_LINKS.sdk}", from: "<latest-version>")\` and \`.product(name: "FeedbackDuck", package: "sdk")\` to the target.
- **Xcode project:** STOP and ask the user: in Xcode, choose File > Add Package Dependencies, paste the package URL, and add \`FeedbackDuck\` to the app target. Do not edit \`project.pbxproj\` by hand.

### B2. Configure and attach

Call \`FeedbackDuck.configure\` once at launch, for example in the \`App\` initializer. Add \`.feedbackDuck()\` to the root view. The modifier installs the floating bubble, the shake trigger, and the presenter.

${fence(iosSnippet?.code ?? "", "swift")}

Optional: add a "Send feedback" row in Settings that calls \`FeedbackDuck.present()\`. If you set \`fields.voice\` to \`.optional\` on a private repo, add \`NSMicrophoneUsageDescription\` and \`NSSpeechRecognitionUsageDescription\` to \`Info.plist\`. Muted screen video (\`fields.video: .optional\`, \`fields.videoAudio: false\`) needs no Info.plist key; iOS shows its own consent alert on the first recording. If you enable \`fields.videoAudio: true\`, add \`NSMicrophoneUsageDescription\` to \`Info.plist\`.

## Part C: Android SDK

Requirements: minSdk 26, compileSdk 36 or later, JDK 21, Gradle 9.2.1 or later, AGP 9.0.1 or later, Kotlin 2.2.10 or later, and Jetpack Compose.

### C1. Add the SDK as a submodule

Use the latest tag from the Rules section:

${fence(ANDROID_INSTALL_CMD, "bash")}

CI checkouts must fetch submodules (for GitHub Actions: \`submodules: recursive\` in \`actions/checkout\`).

### C2. Add the Gradle composite build

${fence(ANDROID_GRADLE_SNIPPET, "kotlin")}

### C3. Configure and attach

Call \`FeedbackDuck.configure\` in \`Application.onCreate\`. If the app has no \`Application\` class, create one and set \`android:name\` in \`AndroidManifest.xml\`. Wrap the root content in \`FeedbackDuckHost\`:

${fence(androidSnippet?.code ?? "", "kotlin")}

Call \`enableEdgeToEdge()\` in the host Activity \`onCreate\` before \`setContent\`. The floating bubble needs it to track the keyboard.

Optional: add a "Send feedback" row in Settings that calls \`FeedbackDuck.present(context)\`. If you set \`fields.voice\` to \`FeedbackDuckVoiceMode.Optional\` on a private repo, declare \`android.permission.RECORD_AUDIO\` in \`AndroidManifest.xml\`. Muted screen video (\`FeedbackDuckVideoMode.Optional\`, \`videoAudio = false\`) needs no permission and no MediaProjection. If you enable \`videoAudio = true\`, declare \`android.permission.RECORD_AUDIO\` in \`AndroidManifest.xml\`.

## Part D: Flutter wrapper

Requirements: Flutter 3.44 or later, Dart 3.8 or later, iOS deployment target 17.0, and Android minSdk 26.

### D1. Add the Git dependency

Add the plugin to \`pubspec.yaml\` with the latest tag from the Rules section, then run \`flutter pub get\`:

${fence(FLUTTER_INSTALL_SNIPPET, "yaml")}

Set the iOS deployment target to \`17.0\` in \`ios/Runner.xcodeproj\`. Set \`minSdk = 26\` in \`android/app/build.gradle.kts\`.

### D2. Configure and attach

Call \`FeedbackDuck.configure\` once at app start. It attaches the bubble and the shake overlay. Do not add \`.feedbackDuck()\` or \`FeedbackDuckHost\`:

${fence(FLUTTER_CONFIG_SNIPPET, "dart")}

Open the form from any button with \`FeedbackDuck.present()\`. If you set \`fields.voice\` to \`optional\` on a private repo, add \`NSMicrophoneUsageDescription\`, \`NSSpeechRecognitionUsageDescription\`, and \`RECORD_AUDIO\` as Part B and Part C describe. If you enable \`fields.videoAudio: true\` without voice notes, add \`NSMicrophoneUsageDescription\` and \`RECORD_AUDIO\`.

## Part E: React Native / Expo wrapper

Requirements: Expo SDK 58 or later, React Native 0.88 or later, Node 22.13 or later, iOS 17 or later, Android minSdk 26 or later, and a development build. Expo Go does not work.

### E1. Install the tarball and the config plugin

${fence(REACT_NATIVE_INSTALL_CMD, "bash")}

Add the config plugin to \`app.json\`:

${fence(REACT_NATIVE_PLUGIN_SNIPPET, "json")}

Run \`npx expo prebuild --clean\`, then build a development client. A bare React Native app needs Expo Modules first: run \`npx install-expo-modules@latest\`, then install the tarball and run \`cd ios && pod install\`. Set the iOS deployment target to 17.0 and \`minSdkVersion\` to 26.

### E2. Configure and attach

Call \`FeedbackDuck.configure\` at app launch. It attaches the overlay. Do not add \`.feedbackDuck()\` or \`FeedbackDuckHost\`:

${fence(REACT_NATIVE_CONFIG_SNIPPET, "tsx")}

Read live state with \`useFeedbackDuckState()\`. Set \`"voice": true\` in the plugin options when the app turns on voice notes, or \`"videoAudio": true\` when it turns on microphone audio inside screen video.

### SDK options

The config uses grouped options: \`fields\`, \`types\`, \`sounds\`, \`strings\`, and \`publicRepo\`. There are no flat flags. \`fields.voice\` and \`fields.video\` stay \`off\` and \`fields.videoAudio\` stays \`false\` unless the user asks for them. Read every string key in ${SDK_API_DOCS_URL}.

${CONFIG_TABLE}

### Host-less overlay

${OVERLAY_SUMMARY}

${OVERLAY_SNIPPETS_MD}

${OVERLAY_HOST_PATH_NOTE}

## Verify

1. Build the app. Use the project's own build or verify script if it has one.
2. Run the Worker smoke test (step A9) against the endpoint.
3. Run a debug build. Call \`FeedbackDuck.present()\` on iOS, Flutter, and React Native, \`FeedbackDuck.present(context)\` on Android, or tap the floating bubble. Send a test report.
4. Confirm that the GitHub issue appears. Use \`gh issue list --repo <owner>/<repo> --limit 3\`, or ask the user to check.

## Store compliance (human)

Tell the user to do these steps. You cannot do them.

- When \`fields.screenshot\` is not \`off\` (the default is \`optional\`), add **Photos** (optional, user-initiated) to the App Store privacy form and to the Google Play Data safety form.
- When \`fields.voice\` is \`optional\` (the default is \`off\`) or \`fields.videoAudio\` is \`true\` (the default is \`false\`) on a private repo, add Apple **Audio Data** and Google Play **Voice or sound recordings** (optional, user-initiated, app functionality, not linked, no tracking). On-device transcription alone adds no store privacy label.
- When \`fields.video\` is \`optional\` (the default is \`off\`) on a private repo, add Apple **Photos or Videos** and Google Play **Videos** (optional, user-initiated, app functionality, not linked, no tracking). Muted screen video (\`fields.videoAudio: false\`) needs no Audio Data declaration.
- State on the app privacy page that Feedback Duck stores attached screenshots, voice notes, and screen videos in Cloudflare R2 for 90 days (private repos only, when the user chooses to attach them).

## Fallback links

- Docs: ${AGENT_URLS.docs} (Markdown: ${AGENT_URLS.docsMarkdown})
- Index for agents: ${AGENT_URLS.llms}
- Full text for agents: ${AGENT_URLS.llmsFull}
- Contract schemas: ${AGENT_URLS.contract} and ${AGENT_URLS.uploadsContract}
- Changelog: ${AGENT_URLS.changelogMarkdown}

## Report

End with this summary. Fill every line.

${fence(
  `Feedback Duck: <done | blocked>
Platform: <iOS | Android | Flutter | React Native | Expo | several>
Endpoint: https://<your-domain>
appId: <app-id>
Target repository: <owner>/<repo>
Changed files:
- <path>
Human steps left:
- <step or "none">
Next step: <one action>`,
  "text",
)}
`;

export const LLMS_TXT = `# Feedback Duck

> Open-source iOS, Android, Flutter, and React Native SDKs plus a self-hosted Cloudflare Worker with a built-in D1 triage Dashboard and 5-channel delivery (GitHub, Linear, Jira Cloud, GitLab, HMAC webhooks). MIT license.

Feedback Duck has no central service. The user deploys the Worker, D1 database, and R2 bucket to their own Cloudflare account. The SDKs support ${SDK_PLATFORMS}. Coding agents can follow the agent skill to add Feedback Duck to an app.

## Docs

- [Documentation](${AGENT_URLS.docsMarkdown}): Overview and shared setup. Self-host the Worker with D1 and Dashboard, configure channels (GitHub, Linear, Jira Cloud, GitLab, webhooks) and R2 token, and read contract v2 (Markdown).
${PLATFORM_DOCS.map((doc) => `- [${doc.name} SDK](${siteUrl(routePath(doc.markdownRouteId))}): ${doc.tagline} Install, configure, voice input, screen video, permissions, and troubleshooting (Markdown).`).join("\n")}
- [Home](${AGENT_URLS.homeMarkdown}): Product summary, how it works, SDK snippets, and privacy stance (Markdown).
- [Changelog](${AGENT_URLS.changelogMarkdown}): Every SDK and Worker release with dates, breaking changes, upgrade notes, and the compatibility table (Markdown). Atom feed: ${AGENT_URLS.changelogFeed}

## Agent setup

- [SKILL.md](${AGENT_URLS.skill}): Step-by-step agent skill that adds Feedback Duck to an iOS, Android, Flutter, or React Native app.
- [Agent skills index](${AGENT_URLS.agentSkillsIndex}): Discovery index for \`npx skills add ${SITE_ORIGIN.replace("https://", "")}\`.

## Contract

- [feedback.v2.schema.json](${AGENT_URLS.contract}): JSON Schema 2020-12 for the report body of \`POST /v2/feedback\`.
- [uploads.v2.schema.json](${AGENT_URLS.uploadsContract}): JSON Schema 2020-12 for the \`POST /v2/uploads\` request (SDK ${SDK_VERSION}, Worker ${WORKER_MIN_FOR_SDK}+).

## Source repos

- [FeedbackDuck/worker](${REPO_LINKS.worker}): Cloudflare Worker hosting the ingest API, Preact triage Dashboard SPA (D1 + R2), and multi-channel outbox (GitHub, Linear, Jira Cloud, GitLab, HMAC webhooks).
- [FeedbackDuck/sdk](${REPO_LINKS.sdk}): iOS, Android, Flutter, and React Native SDKs and the shared contract.

## Optional

- [Full text](${AGENT_URLS.llmsFull}): Documentation and SKILL.md in one file.
- [Privacy](${AGENT_URLS.privacy}): Privacy page for the Feedback Duck website.
`;

export const LLMS_FULL_TXT = `${DOCS_MD}
---

${PLATFORM_DOCS_MD.join("\n---\n\n")}
---

# Agent skill: SKILL.md

Source: ${AGENT_URLS.skill}

${SKILL_MD}`;

/** Schema of the agent-skills well-known discovery index (read by `npx skills add <domain>`). */
export const AGENT_SKILLS_DISCOVERY_SCHEMA =
  "https://schemas.agentskills.io/discovery/0.2.0/schema.json";

export interface AgentSkillsIndex {
  readonly $schema: typeof AGENT_SKILLS_DISCOVERY_SCHEMA;
  readonly skills: readonly {
    readonly name: string;
    readonly type: "skill-md";
    readonly description: string;
    readonly url: string;
    readonly digest: string;
  }[];
}

async function sha256Digest(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `sha256:${hex}`;
}

/** Builds /.well-known/agent-skills/index.json. The digest covers the exact SKILL.md bytes. */
export async function buildAgentSkillsIndex(): Promise<AgentSkillsIndex> {
  return {
    $schema: AGENT_SKILLS_DISCOVERY_SCHEMA,
    skills: [
      {
        name: SKILL_NAME,
        type: "skill-md",
        description: SKILL_DESCRIPTION,
        url: AGENT_URLS.skill,
        digest: await sha256Digest(SKILL_MD),
      },
    ],
  };
}

export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";
export const TEXT_CONTENT_TYPE = "text/plain; charset=utf-8";
