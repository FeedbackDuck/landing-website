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
} from "../infrastructure/site-links.ts";
import {
  ANDROID_GRADLE_SNIPPET,
  ANDROID_INSTALL_CMD,
  API_REQUEST_SAMPLE,
  API_STATUS_ROWS,
  APPS_JSON_SAMPLE,
  GITHUB_APP_CMD,
  GITHUB_APP_PERMISSIONS,
  MULTIPART_PARTS,
  R2_LIFECYCLE_CMD,
  SDK_CONFIG_FIELDS,
  VOICE_CONFIG_SNIPPETS,
  VOICE_INPUT_ITEMS,
  VOICE_INPUT_SUMMARY,
  VOICE_STRING_KEYS,
  WORKER_INSTALL_CMD,
  WORKER_SECRETS_DEPLOY_CMD,
  WRANGLER_ROUTE_SNIPPET,
} from "./docs-content.ts";
import {
  PRIVACY_TILES,
  SDK_SNIPPETS,
  SELF_HOST_CHECKLIST,
  WORKFLOW_STEPS,
} from "./home-content.ts";
import { SDK_MIGRATION_ROWS } from "./migration-content.ts";
import { routePath } from "./site-map.ts";

export const SKILL_NAME = "feedback-duck";

export const SKILL_DESCRIPTION =
  "Add Feedback Duck in-app feedback to an iOS (SwiftUI) or Android (Jetpack Compose) app. " +
  "Each user report becomes a GitHub issue through a self-hosted Cloudflare Worker. " +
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

const MULTIPART_TABLE = table(
  ["Part", "Required", "Content type", "Limit", "Notes"],
  MULTIPART_PARTS.map((row) => [
    `\`${row.part}\``,
    row.required,
    `\`${row.contentType}\``,
    row.limit,
    row.notes,
  ]),
);

const MIGRATION_TABLE = table(
  ["v2.x", "v3.0.0"],
  SDK_MIGRATION_ROWS.map((row) => [row.v2, row.v3]),
);

const VOICE_INPUT_LIST = VOICE_INPUT_ITEMS.map((item) => `- **${item.label}.** ${item.text}`).join(
  "\n",
);

const VOICE_CONFIG_MD = VOICE_CONFIG_SNIPPETS.map(
  (snippet) =>
    `#### ${snippet.title} (${snippet.meta})\n\n${fence(snippet.code, snippet.title.startsWith("iOS") ? "swift" : "kotlin")}`,
).join("\n\n");

const VOICE_STRING_KEYS_TABLE = table(
  ["Key", "English default"],
  VOICE_STRING_KEYS.map((row) => [`\`${row.key}\``, row.english]),
);

const AGENT_SETUP_MD = `## Install with your AI agent

Claude Code, OpenAI Codex, Cursor, and Google Antigravity can read the skill.

**${AGENT_INSTALL_LABELS.recommended}:** paste this line into your coding agent:

${fence(AGENT_PROMPT, "text")}

**${AGENT_INSTALL_LABELS.alternative}:** install the Feedback Duck skill into your agent:

${fence(SKILLS_ADD_CMD, "bash")}

The agent reads [SKILL.md](${AGENT_URLS.skill}). It shows you a plan and waits for your "yes" before it changes files.`;

export const DOCS_MD = `# Feedback Duck documentation

> Self-host the Feedback Duck Worker on Cloudflare, create your GitHub App, configure apps.json, install the native iOS and Android SDKs, and read API contract v2.

Feedback Duck runs inside your own Cloudflare account and writes directly to your GitHub repositories.

- HTML version: ${AGENT_URLS.docs}
- Agent skill: ${AGENT_URLS.skill}
- Contract schema: ${AGENT_URLS.contract}

${AGENT_SETUP_MD}

## 1. Self-host the Cloudflare Worker

Use [Deploy to Cloudflare](${REPO_LINKS.deployUrl}) or clone [FeedbackDuck/worker](${REPO_LINKS.worker}) directly. The Worker uses a \`SHOTS\` R2 bucket and Cloudflare rate limits. Keep \`workers_dev\` off and attach your own custom domain.

Clone and install dependencies (Bun and Wrangler):

${fence(WORKER_INSTALL_CMD, "bash")}

Attach a custom domain in \`wrangler.jsonc\` (\`workers_dev: false\`):

${fence(WRANGLER_ROUTE_SNIPPET, "jsonc")}

Configure an R2 bucket lifecycle rule that covers \`shots/\` and \`voice/\` (or the whole bucket) with a 180-day expiry. Upload secrets and deploy after steps 2 and 3.

${fence(R2_LIFECYCLE_CMD, "bash")}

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

Upload secrets, verify, and deploy. Use the App ID that the helper printed in step 2:

${fence(WORKER_SECRETS_DEPLOY_CMD, "bash")}

Save \`.github-app.pkcs8.pem\` in your password manager, then delete it. Verify your route with \`scripts/smoke.sh\`.

## 4. Install and configure native SDKs

[FeedbackDuck/sdk](${REPO_LINKS.sdk}) supports iOS 17 or later (Swift 6) and Android minSdk 26 or later (Jetpack Compose). You must pass your own HTTPS Worker URL.

### Android · Git submodule install

${fence(ANDROID_INSTALL_CMD, "bash")}

### Android · Gradle composite build

Requires Gradle 9.2.1+, AGP 9.0.1+, and Kotlin 2.2.10+.

${fence(ANDROID_GRADLE_SNIPPET, "kotlin")}

### ${iosSnippet?.title ?? "iOS"} (${iosSnippet?.meta ?? ""})

${fence(iosSnippet?.code ?? "", "swift")}

### ${androidSnippet?.title ?? "Android"} (${androidSnippet?.meta ?? ""})

${fence(androidSnippet?.code ?? "", "kotlin")}

**Android host note:** Call \`enableEdgeToEdge()\` in your host Activity so the floating bubble tracks keyboard insets reliably. Open feedback manually from any screen with \`FeedbackDuck.present()\` on iOS or \`FeedbackDuck.present(context)\` on Android.

### FeedbackDuckConfig options

${CONFIG_TABLE}

### Voice input

${VOICE_INPUT_SUMMARY}

${VOICE_CONFIG_MD}

${VOICE_INPUT_LIST}

Voice string keys (Android replaces \`.\` with \`_\`):

${VOICE_STRING_KEYS_TABLE}

### Migrating from v2 to v3

${MIGRATION_TABLE}

## 5. API contract v2

Clients send \`multipart/form-data\` (parts \`report\`, \`screenshot\`, and \`audio\`) to \`POST /v2/feedback\`. Total body cap is 1,200,000 bytes. Media routes are \`/v2/s/<hex>.jpg\` and \`/v2/a/<hex>.m4a\`. Schema: ${AGENT_URLS.contract}

${MULTIPART_TABLE}

Sample \`report\` part (JSON):

${fence(API_REQUEST_SAMPLE, "json")}

HTTP status responses:

${STATUS_TABLE}
`;

export const HOME_MD = `# Feedback Duck

> In-app bug reports, delivered as GitHub issues. Open-source iOS and Android SDKs plus a stateless Cloudflare Worker that turns in-app feedback into GitHub issues. MIT license.

Self-host one stateless Cloudflare Worker, embed the native iOS or Android SDK, and triage user reports in the repositories you already own.

- Docs: ${AGENT_URLS.docs} (Markdown: ${AGENT_URLS.docsMarkdown})
- Agent skill: ${AGENT_URLS.skill}
- Worker: ${REPO_LINKS.worker}
- SDK: ${REPO_LINKS.sdk}
- Deploy to Cloudflare: ${REPO_LINKS.deployUrl}

${AGENT_SETUP_MD}

## How Feedback Duck works

Three components and no centrally hosted service.

${WORKFLOW_STEPS.map((step) => `### ${step.tag}: ${step.title}\n\n${step.body}\n\n\`${step.command}\``).join("\n\n")}

## Native SDKs for iOS and Android

Apple frameworks on iOS, plus AndroidX and Jetpack Compose on Android. Your own HTTPS Worker endpoint is required.

${SDK_SNIPPETS.map((snippet) => `### ${snippet.title} (${snippet.meta})\n\n${fence(snippet.code, snippet.lang)}`).join("\n\n")}

## Privacy stance

Built to keep user reports inside the repository you control. Read the privacy page: ${AGENT_URLS.privacy}

${PRIVACY_TILES.map((tile) => `- **${tile.title}.** ${tile.body}`).join("\n")}

## Self-host checklist

${SELF_HOST_CHECKLIST.map((item) => `${item.step}. **${item.title}.** ${item.body}${item.command ? ` Command: \`${item.command}\`` : ""}`).join("\n")}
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
3. The native SDK (${REPO_LINKS.sdk}) for iOS (SwiftUI) or Android (Jetpack Compose).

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
- **Both:** handle each app as a separate part. Each app gets its own \`appId\`.
- **Other platforms** (React Native, Flutter, web): STOP and tell the user that the SDK supports only native iOS and Android now. The Worker accepts any client that follows the contract.

### Existing integration

Search the code for \`import FeedbackDuck\`, \`FeedbackDuck.configure\`, \`.feedbackDuck()\`, \`FeedbackDuckHost\`, \`com.eslamx.feedbackduck\`, and \`feedback-duck-sdk\`.

- Add only the missing parts.
- Never replace or reconfigure a working setup.
- Keep the existing \`appId\` and endpoint.

### Worker endpoint

Ask the user: "Do you already have a deployed Feedback Duck Worker? If yes, send the base Worker URL (https://<your-domain>) and the appId for this app."

- **Yes:** check that the appId is in that Worker's \`apps.json\` (ask the user). Then skip Part A. Go to Part B or Part C.
- **No:** do Part A first.

## Rules

- **Do not pin versions from memory.** Find the latest SDK tag with \`${SDK_TAGS_CMD}\`. Use that tag in place of \`${SDK_TAG}\` (and the version without "v" in place of \`${SDK_VERSION}\`) in the snippets below.
- **Never read or print secrets.** Do not open, print, or copy \`.env\`, \`.dev.vars\`, the \`.pem\` key file, or any token. Pipe the key file straight into \`wrangler secret put\`.
- **Never commit secrets.** Do not commit \`.env\`, \`.dev.vars\`, or any \`.pem\` file.
- **Keep the Worker fork private.** \`apps.json\` lists the user's repositories.
- **The endpoint is required.** Pass the base Worker URL (\`https://<your-domain>\`), not a full path. The SDK posts to \`<endpoint>/v2/feedback\`. It must be an \`https\` URL with a host, no user info, and no whitespace. A bad endpoint disables the SDK and logs one error.
- **Public repositories.** Set \`publicRepo\` with an \`owner/name\` slug. The SDK hides email, screenshot, and voice on the device and shows the public warning.
- **Ask before each human step.** When a step says "STOP and ask the user", stop, tell the user exactly what to do, and wait for "done".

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

Ask the user for the domain. Add the route and set \`MEDIA_BASE_URL\` (origin only) in \`wrangler.jsonc\`:

${fence(WRANGLER_ROUTE_SNIPPET, "jsonc")}

Keep \`workers_dev\` and \`preview_urls\` false.

### A6. Create the R2 bucket

The Deploy to Cloudflare button creates the bucket. For a manual clone, create it and add the 180-day expiry rule for \`shots/\` and \`voice/\` (or the whole bucket). Check the flags with \`bunx wrangler r2 bucket lifecycle add --help\` first.

${fence(R2_LIFECYCLE_CMD, "bash")}

### A7. Set secrets, verify, and deploy

STOP and ask the user: save the key file \`.github-app.pkcs8.pem\` in a password manager. Do not read the file yourself. Wait for "done".

Then run this. Replace \`<app-id>\` with the App ID that the helper printed. The App ID is not a secret.

${fence(WORKER_SECRETS_DEPLOY_CMD, "bash")}

STOP and ask the user: confirm that the key is in the password manager. Then delete the key file with \`rm .github-app.pkcs8.pem\`.

### A8. Smoke test

${fence(SMOKE_CMD, "bash")}

Expect \`status: 201\` and \`smoke passed\`. A new issue appears in the target repository.

### A9. Commit the Worker config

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

Optional: add a "Send feedback" row in Settings that calls \`FeedbackDuck.present()\`. If you set \`fields.voice\` to \`.optional\` on a private repo, add \`NSMicrophoneUsageDescription\` and \`NSSpeechRecognitionUsageDescription\` to \`Info.plist\`.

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

Optional: add a "Send feedback" row in Settings that calls \`FeedbackDuck.present(context)\`. If you set \`fields.voice\` to \`FeedbackDuckVoiceMode.Optional\` on a private repo, declare \`android.permission.RECORD_AUDIO\` in \`AndroidManifest.xml\`.

### SDK options

The config uses grouped options: \`fields\`, \`types\`, \`sounds\`, \`strings\`, and \`publicRepo\`. There are no flat flags. Read every string key in ${SDK_API_DOCS_URL}.

${CONFIG_TABLE}

## Verify

1. Build the app. Use the project's own build or verify script if it has one.
2. Run the Worker smoke test (step A8) against the endpoint.
3. Run a debug build. Call \`FeedbackDuck.present()\` (iOS) or \`FeedbackDuck.present(context)\` (Android), or tap the floating bubble. Send a test report.
4. Confirm that the GitHub issue appears. Use \`gh issue list --repo <owner>/<repo> --limit 3\`, or ask the user to check.

## Store compliance (human)

Tell the user to do these steps. You cannot do them.

- When \`fields.screenshot\` is not \`off\` (the default is \`optional\`), add **Photos** (optional, user-initiated) to the App Store privacy form and to the Google Play Data safety form.
- When \`fields.voice\` is \`optional\` (the default is \`off\`) on a private repo, add Apple **Audio Data** and Google Play **Voice or sound recordings** (optional, user-initiated, app functionality, not linked, no tracking). On-device transcription alone adds no store privacy label.
- State on the app privacy page that Feedback Duck stores attached screenshots and voice notes in Cloudflare R2 for 180 days (private repos only, when the user turns on the attach toggle).

## Fallback links

- Docs: ${AGENT_URLS.docs} (Markdown: ${AGENT_URLS.docsMarkdown})
- Index for agents: ${AGENT_URLS.llms}
- Full text for agents: ${AGENT_URLS.llmsFull}
- Contract schema: ${AGENT_URLS.contract}

## Report

End with this summary. Fill every line.

${fence(
  `Feedback Duck: <done | blocked>
Platform: <iOS | Android | both>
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

> Open-source iOS and Android SDKs plus a stateless, self-hosted Cloudflare Worker. Each in-app user report becomes a GitHub issue. MIT license.

Feedback Duck has no central service. The user deploys the Worker to their own Cloudflare account and creates their own GitHub App. The SDKs support iOS 17+ (Swift 6, SwiftUI) and Android minSdk 26+ (Jetpack Compose). Coding agents can follow the agent skill to add Feedback Duck to an app.

## Docs

- [Documentation](${AGENT_URLS.docsMarkdown}): Self-host the Worker, create the GitHub App, configure apps.json, install the SDKs, and read contract v2 (Markdown).
- [Home](${AGENT_URLS.homeMarkdown}): Product summary, how it works, SDK snippets, and privacy stance (Markdown).

## Agent setup

- [SKILL.md](${AGENT_URLS.skill}): Step-by-step agent skill that adds Feedback Duck to an iOS or Android app.
- [Agent skills index](${AGENT_URLS.agentSkillsIndex}): Discovery index for \`npx skills add ${SITE_ORIGIN.replace("https://", "")}\`.

## Contract

- [feedback.v2.schema.json](${AGENT_URLS.contract}): JSON Schema 2020-12 for the \`report\` part of \`POST /v2/feedback\`.

## Source repos

- [FeedbackDuck/worker](${REPO_LINKS.worker}): Cloudflare Worker that validates reports and creates GitHub issues.
- [FeedbackDuck/sdk](${REPO_LINKS.sdk}): Native iOS and Android SDKs and the shared contract.

## Optional

- [Full text](${AGENT_URLS.llmsFull}): Documentation and SKILL.md in one file.
- [Privacy](${AGENT_URLS.privacy}): Privacy page for the Feedback Duck website.
`;

export const LLMS_FULL_TXT = `${DOCS_MD}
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
