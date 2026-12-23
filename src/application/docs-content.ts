import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";
import type { SiteRouteId } from "./site-map.ts";

export interface ConfigOptionRow {
  readonly field: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly notes: string;
}

export interface VoiceInputItem {
  readonly label: string;
  readonly text: string;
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

export interface ApiStatusRow {
  readonly status: string;
  readonly body: string;
  readonly meaning: string;
}

export const WRANGLER_ROUTE_SNIPPET = `{
  "vars": {
    "MEDIA_BASE_URL": "https://feedback.example.com",
    "R2_ACCOUNT_ID": "<your-account-id>",
    "R2_BUCKET_NAME": "feedback-duck-screenshots"
  },
  "routes": [
    { "pattern": "feedback.example.com", "custom_domain": true }
  ]
}`;

export const R2_LIFECYCLE_CMD = `bunx wrangler r2 bucket create feedback-duck-screenshots
bunx wrangler r2 bucket lifecycle add feedback-duck-screenshots expire-shots shots/ --expire-days 90
bunx wrangler r2 bucket lifecycle add feedback-duck-screenshots expire-voice voice/ --expire-days 90
bunx wrangler r2 bucket lifecycle add feedback-duck-screenshots expire-video video/ --expire-days 90`;

export const WORKER_SECRETS_DEPLOY_CMD = `echo <app-id> | bunx wrangler secret put GITHUB_APP_ID
bunx wrangler secret put GITHUB_APP_PRIVATE_KEY < .github-app.pkcs8.pem
bunx wrangler secret put R2_ACCESS_KEY_ID
bunx wrangler secret put R2_SECRET_ACCESS_KEY
./scripts/verify.sh && bunx wrangler deploy`;

/** D1 setup for the Dashboard. Shared by /docs/, /docs.md, and SKILL.md. */
export const D1_CREATE_CMD = "bunx wrangler d1 create feedback-duck";

export const D1_MIGRATE_CMD = "bun run db:migrate:remote";

/** The importer writes to the local database without --remote. */
export const D1_IMPORT_CMD = "bun run migrate:apps-json --remote";

export const VAULT_KEY_CMD = "openssl rand -base64 32 | bunx wrangler secret put ENCRYPTION_KEY";

export const VAULT_KEY_NOTE =
  "The command does not show the key, and Cloudflare never shows it again. If you want a backup, run openssl rand -base64 32 alone in your own terminal, save the result in your password manager, and paste it at the wrangler prompt. If you lose the key, enter the channel tokens again.";

export const DASHBOARD_PASSWORD_CMD = "bunx wrangler secret put DASHBOARD_PASSWORD";

/** The full D1 block for people. SKILL.md splits it into single steps. */
export const D1_SETUP_CMD = `${D1_CREATE_CMD}
# Paste the returned database_id into wrangler.jsonc under d1_databases[0]
${D1_MIGRATE_CMD}

# Import apps.json as apps and GitHub channels
${D1_IMPORT_CMD}

# Set the vault key and the Dashboard password (or the Cloudflare Access variables)
${VAULT_KEY_CMD}
${DASHBOARD_PASSWORD_CMD}`;

/** Dashboard steps for the R2 API token. The Worker signs upload URLs with it. */
export const R2_TOKEN_STEPS = [
  "Open R2, then Manage API Tokens, in the Cloudflare dashboard.",
  "Choose Create Account API token with the Object Read & Write permission.",
  "Limit the token to your media bucket only.",
  "Copy the access key ID and the secret access key. Cloudflare shows the secret once.",
] as const;

export const R2_TOKEN_NOTE =
  "Without the token, POST /v2/uploads returns 503 uploads_not_configured and SDK 3.2.0 cannot send media. Apps that pin hosts must also allow <account-id>.r2.cloudflarestorage.com, the signed upload host.";

export const ANDROID_INSTALL_CMD = `git submodule add https://github.com/FeedbackDuck/sdk feedback-duck-sdk
git -C feedback-duck-sdk checkout ${SDK_TAG}`;

export const ANDROID_GRADLE_SNIPPET = `// settings.gradle.kts
includeBuild("feedback-duck-sdk/android")

// app/build.gradle.kts
dependencies {
    implementation("com.eslamx.feedbackduck:sdk:${SDK_VERSION}")
}`;

export const FLUTTER_INSTALL_SNIPPET = `# pubspec.yaml
dependencies:
  feedback_duck:
    git:
      url: https://github.com/FeedbackDuck/sdk
      path: flutter
      ref: ${SDK_TAG}`;

export const FLUTTER_CONFIG_SNIPPET = `import 'package:feedback_duck/feedback_duck.dart';

await FeedbackDuck.configure(
  const FeedbackDuckConfig(
    appId: 'my-app-flutter',
    appName: 'My App',
    endpoint: 'https://feedback.example.com',
  ),
);

await FeedbackDuck.present();`;

export const REACT_NATIVE_INSTALL_CMD = `npx expo install https://github.com/FeedbackDuck/sdk/releases/download/${SDK_TAG}/feedback-duck-react-native-${SDK_VERSION}.tgz`;

export const REACT_NATIVE_PLUGIN_SNIPPET = `{
  "expo": {
    "plugins": [
      ["@feedback-duck/react-native", { "voice": false }]
    ]
  }
}`;

export const REACT_NATIVE_CONFIG_SNIPPET = `import { FeedbackDuck } from '@feedback-duck/react-native';

FeedbackDuck.configure({
  appId: 'my-app-expo',
  appName: 'My App',
  endpoint: 'https://feedback.example.com',
});

FeedbackDuck.present();`;

export const FLUTTER_SNIPPETS = [
  {
    title: "Flutter · pubspec.yaml",
    meta: "git dependency · flutter path",
    lang: "yaml",
    code: FLUTTER_INSTALL_SNIPPET,
  },
  {
    title: "Flutter · Configure",
    meta: "Dart 3.8 · Flutter 3.44+",
    lang: "dart",
    code: FLUTTER_CONFIG_SNIPPET,
  },
] as const;

export const REACT_NATIVE_SNIPPETS = [
  {
    title: "React Native · expo install",
    meta: "Expo SDK 58 · RN 0.88 · dev build",
    lang: "bash",
    code: REACT_NATIVE_INSTALL_CMD,
  },
  {
    title: "React Native · app.json plugin",
    meta: "config plugin",
    lang: "json",
    code: REACT_NATIVE_PLUGIN_SNIPPET,
  },
  {
    title: "React Native · Configure",
    meta: "TypeScript",
    lang: "tsx",
    code: REACT_NATIVE_CONFIG_SNIPPET,
  },
] as const;

export const WRAPPER_SNIPPETS = [...FLUTTER_SNIPPETS, ...REACT_NATIVE_SNIPPETS];

export const OVERLAY_SNIPPETS = [
  {
    title: "iOS · UIKit host",
    meta: "FeedbackDuck.attachOverlay()",
    code: `// Call once at launch, for example in the app delegate
FeedbackDuck.attachOverlay()

// Remove the overlay later:
FeedbackDuck.detachOverlay()`,
  },
  {
    title: "Android · Views host",
    meta: "FeedbackDuck.attachOverlay(activity)",
    code: `// Call in Activity.onCreate
FeedbackDuck.attachOverlay(this)

// Remove the overlay later:
FeedbackDuck.detachOverlay(this)`,
  },
] as const;

export const OVERLAY_SUMMARY =
  "SDK 3.1.0 adds a host-less overlay. Use it when the host app has no SwiftUI root or Compose root, for example UIKit, Android Views, Flutter, and React Native.";

export const OVERLAY_HOST_PATH_NOTE =
  "Use one host path only. Add the SwiftUI modifier .feedbackDuck() or the Compose FeedbackDuckHost, or call attachOverlay. Do not add both. Together they draw two bubbles. The Flutter and React Native wrappers call attachOverlay, so do not add the root modifier in those apps.";

export const WRAPPER_REQUIREMENTS = [
  {
    platform: "Flutter",
    requirement:
      "Flutter 3.44 or later, Dart 3.8 or later, iOS deployment target 17.0, Android minSdk 26 and compileSdk 36, AGP 9 or later, JDK 17 or later.",
  },
  {
    platform: "React Native / Expo",
    requirement:
      "Expo SDK 58 or later, React Native 0.88 or later (New Architecture), Node 22.13 or later, iOS 17 or later, Android minSdk 26 or later, a development build. Expo Go does not work.",
  },
] as const;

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
      "Base Worker URL (for example https://feedback.example.com). SDK posts to /v2/feedback. Must use https with a host, no user info, and no whitespace.",
  },
  {
    field: "publicRepo",
    type: "FeedbackDuckPublicRepo?",
    defaultValue: "nil",
    notes:
      "An owner/name slug for a public repository. Hides email, screenshot, voice, and video, shows the public warning, and offers the GitHub link.",
  },
  {
    field: "fields",
    type: "FeedbackDuckFields",
    defaultValue: ".default",
    notes:
      "Sets title, email, and screenshot to off, optional, or required. Sets markup (bool), voice, and video (off default, or optional).",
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
    field: "previewPlacement",
    type: "FeedbackDuckPreviewPlacement",
    defaultValue: ".inline",
    notes:
      "Puts the Preview button at the end of the form (inline) or in the top bar, opposite Close (topBar). Nothing stays above the keyboard.",
  },
  {
    field: "theme",
    type: "FeedbackDuckTheme",
    defaultValue: ".default",
    notes: "Custom light and dark color tokens, card radii, and font overrides.",
  },
] as const;

export interface VoiceStringKeyRow {
  readonly key: string;
  readonly english: string;
}

export const VOICE_INPUT_SUMMARY =
  "Set fields.voice to optional (default is off) to enable voice input on private repositories. Public repositories force voice off.";

export const VOICE_CONFIG_SNIPPETS = [
  {
    title: "iOS · Enable voice input",
    meta: "Swift + Info.plist",
    code: `fields: FeedbackDuckFields(voice: .optional)
// Info.plist:
// NSMicrophoneUsageDescription
// NSSpeechRecognitionUsageDescription`,
  },
  {
    title: "Android · Enable voice input",
    meta: "Kotlin + AndroidManifest.xml",
    code: `fields = FeedbackDuckFields(voice = FeedbackDuckVoiceMode.Optional)
// AndroidManifest.xml:
// <uses-permission android:name="android.permission.RECORD_AUDIO" />`,
  },
] as const;

export const VOICE_INPUT_ITEMS: readonly VoiceInputItem[] = [
  {
    label: "Live on-device text",
    text: "iOS 26+ uses SpeechAnalyzer and Android 13+ (API 33+) uses on-device SpeechRecognizer to stream live text into the message field. Transcription stays on the device. Older systems record audio only with no transcript.",
  },
  {
    label: "Optional voice note",
    text: "One recording makes an AAC .m4a file (max 2:00, max 524,288 bytes). The attach toggle starts off by default. Audio leaves the device only when the user turns on the toggle. Voice notes go to private repositories only and stay in R2 under voice/ for 90 days. With an attached voice note, the message may stay empty.",
  },
  {
    label: "Host permission strings",
    text: "Add NSMicrophoneUsageDescription and NSSpeechRecognitionUsageDescription to iOS Info.plist. Declare android.permission.RECORD_AUDIO in AndroidManifest.xml. The SDK asks on the first mic tap. On Android, missing RECORD_AUDIO hides the mic button.",
  },
  {
    label: "Store privacy labels",
    text: 'Declare Apple "Audio Data" and Google Play "Voice or sound recordings" (optional, user-initiated, app functionality, not linked, no tracking) when a voice note can be sent. On-device transcription alone adds no store label.',
  },
] as const;

export const VOICE_STRING_KEYS: readonly VoiceStringKeyRow[] = [
  { key: "feedback.form.voice.mic", english: "Record voice note" },
  { key: "feedback.form.voice.stop", english: "Stop recording" },
  {
    key: "feedback.form.voice.permission_denied",
    english: "Microphone access is off. You can still type your note.",
  },
  { key: "feedback.form.voice.attach", english: "Attach my voice note" },
  { key: "feedback.form.voice.title", english: "Voice note" },
  { key: "feedback.form.voice.delete", english: "Delete" },
  {
    key: "feedback.preview.voice_note",
    english: "The voice note is kept for 90 days.",
  },
  {
    key: "feedback.form.error.audio_invalid",
    english: "Remove the voice note and try again.",
  },
] as const;

export const VIDEO_SUMMARY =
  "Set fields.video to optional (default is off) to let users record the app screen on private repositories. Public repositories force video and videoAudio off. Muted video needs no permission; set fields.videoAudio to true to record microphone voice in the same video.";

export const VIDEO_ITEMS: readonly VoiceInputItem[] = [
  {
    label: "Two ways to start",
    text: "The form shows Record screen. A still long-press on the floating duck also starts a recording, and the bubble offers the accessibility action Record screen.",
  },
  {
    label: "What the clip holds",
    text: "H.264 .mp4, 720 px on the short side, 1 Mbps, up to 30 s. Video-only by default. When fields.videoAudio is true, mono AAC-LC microphone audio (64 kbps) is muxed into the same .mp4 (no app playback audio). Only the app windows are recorded, and the bubble hides while recording.",
  },
  {
    label: "Opt-in microphone audio",
    text: "fields.videoAudio defaults to false so muted hosts need zero microphone permissions and zero Audio Data store labels. When true, declare NSMicrophoneUsageDescription (iOS) or RECORD_AUDIO (Android). Missing permissions or denial fall back to muted video without crashing.",
  },
  {
    label: "Stop and keep",
    text: "Background, a call, screen lock, rotation, or three capture errors in a row stop the recording and keep the clip. A clip under 1 s is dropped with a notice. On Android, a clip under 5 s needs a message or a voice note before it can go, so store test robots send no empty reports.",
  },
  {
    label: "Size guard",
    text: "Over 4 MiB, the SDK encodes the clip once more at 700 kbps. Still too large, it offers Trim to the last 20 s (preserving any microphone audio track). R2 keeps the video for 90 days.",
  },
  {
    label: "iOS capture",
    text: "ReplayKit writes into AVAssetWriter. The first recording shows the system consent alert (and chains the microphone alert when fields.videoAudio is true). Record screen hides when ReplayKit is not available, for example on the simulator.",
  },
  {
    label: "Android capture",
    text: "A 10 fps PixelCopy compositor feeds a MediaCodec H.264 encoder, with optional AudioRecord AAC muxing when fields.videoAudio is true. It needs no MediaProjection and includes SurfaceView content.",
  },
] as const;

export const VIDEO_STRING_KEYS: readonly VoiceStringKeyRow[] = [
  { key: "feedback.video.record", english: "Record screen" },
  { key: "feedback.video.stop", english: "Stop recording" },
  { key: "feedback.video.title", english: "Screen video" },
  {
    key: "feedback.video.note",
    english: "The video shows everything on the screen. It is kept for 90 days.",
  },
  {
    key: "feedback.video.note_audio",
    english:
      "The video shows everything on the screen and includes your microphone audio. It is kept for 90 days.",
  },
  { key: "feedback.video.mic_active", english: "Microphone on" },
  {
    key: "feedback.video.mic_muted_notice",
    english: "Microphone access is off. Recorded without sound.",
  },
  { key: "feedback.video.trim", english: "Trim to the last 20 s" },
  {
    key: "feedback.video.error.declined",
    english: "Screen recording was not allowed. You can try again.",
  },
  {
    key: "feedback.video.error.too_short",
    english: "The video was too short. Record at least 1 second.",
  },
  {
    key: "feedback.form.video.notice.needs_text",
    english: "This video is very short. To send it, write what happened. (Android)",
  },
] as const;

export interface UploadKindRow {
  readonly kind: string;
  readonly contentType: string;
  readonly size: string;
  readonly duration: string;
  readonly key: string;
}

/** POST /v2/uploads file kinds. Source: FeedbackDuck/worker contract/README.md (v4.0.2). */
export const UPLOAD_KINDS: readonly UploadKindRow[] = [
  {
    kind: "screenshot",
    contentType: "image/jpeg",
    size: "1 to 460,800 bytes",
    duration: "1 to 2048 px per side",
    key: "shots/<id>.jpg",
  },
  {
    kind: "audio",
    contentType: "audio/mp4",
    size: "1 to 524,288 bytes",
    duration: "1 to 125 s",
    key: "voice/<id>.m4a",
  },
  {
    kind: "video",
    contentType: "video/mp4",
    size: "1 to 4,194,304 bytes",
    duration: "1 to 32 s, H.264 avc1",
    key: "video/<id>.mp4",
  },
] as const;

export interface FlowStep {
  readonly step: string;
  readonly request: string;
  readonly text: string;
}

/** The three calls of one report with media. */
export const UPLOAD_FLOW: readonly FlowStep[] = [
  {
    step: "1",
    request: "POST /v2/uploads",
    text: "Send the kind, exact size, and type of each file. The Worker returns one write-once signed PUT URL and one ID per file. Each URL lives for 15 minutes.",
  },
  {
    step: "2",
    request: "PUT <signed R2 URL>",
    text: "Send each file straight to R2 with the exact headers from step 1. The bytes never pass through the Worker. A second PUT returns 412, which counts as done.",
  },
  {
    step: "3",
    request: "POST /v2/feedback",
    text: "Send the JSON report with the media IDs. The Worker checks each object with small range reads, deletes a bad file, and opens the issue.",
  },
] as const;

export const UPLOADS_REQUEST_SAMPLE = `{
  "v": 2,
  "appId": "my-app-ios",
  "installId": "kM3nQ7pR2sT8vW1xY4zA6B",
  "reportId": "3f0c9a5e-6b21-4c0d-9e77-2a4b8d1c5e90",
  "files": [
    { "kind": "screenshot", "size": 182430, "type": "image/jpeg" },
    { "kind": "video", "size": 3900000, "type": "video/mp4" }
  ]
}`;

export const UPLOADS_RESPONSE_SAMPLE = `{
  "ok": true,
  "uploads": [
    {
      "kind": "screenshot",
      "id": "8f14e45fceea167a5a36dedd4bea2543",
      "url": "https://<account-id>.r2.cloudflarestorage.com/...",
      "method": "PUT",
      "headers": {
        "content-type": "image/jpeg",
        "content-length": "182430",
        "if-none-match": "*",
        "x-amz-meta-app-id": "my-app-ios",
        "x-amz-meta-report-id": "3f0c9a5e-6b21-4c0d-9e77-2a4b8d1c5e90"
      },
      "expiresAt": "2026-12-08T10:15:00.000Z"
    }
  ]
}`;

export const MULTIPART_NOTE =
  "Worker 4.x still accepts multipart/form-data on POST /v2/feedback for SDK 3.0 and 3.1. The total body cap is 1,050,624 bytes. A video part returns 400 unknown_part. Send video with the upload flow.";

export const API_REQUEST_SAMPLE = `{
  "v": 2,
  "appId": "my-app-ios",
  "reportId": "3f0c9a5e-6b21-4c0d-9e77-2a4b8d1c5e90",
  "installId": "kM3nQ7pR2sT8vW1xY4zA6B",
  "type": "bug",
  "title": "Filter resets after screen rotation",
  "message": "When I rotate the phone on the search tab, the active filter clears.",
  "dictated": false,
  "diagnostics": {
    "platform": "ios",
    "osVersion": "18.2",
    "appVersion": "1.4.0",
    "build": "241",
    "locale": "en-US"
  },
  "media": {
    "screenshot": "8f14e45fceea167a5a36dedd4bea2543",
    "video": "45c48cce2e2d7fbdea1afc51c7c6ad26"
  }
}`;

/** Responses of POST /v2/uploads and POST /v2/feedback. Source: worker contract/README.md. */
export const API_STATUS_ROWS: readonly ApiStatusRow[] = [
  {
    status: "201",
    body: '{"ok":true,"reportId":"...","issueUrl":"..."}',
    meaning:
      "Issue created. issueUrl returns only for public repositories. /v2/uploads returns the uploads list.",
  },
  {
    status: "400",
    body: '{"ok":false,"error":"invalid:message"}',
    meaning:
      "Bad JSON, schema violation, unknown key, or unknown part. invalid:<kind> means a media file failed its checks and the Worker deleted it.",
  },
  {
    status: "400",
    body: '{"ok":false,"error":"missing:video"}',
    meaning: "A media ID names an object that is not in R2. The SDK uploads that file again once.",
  },
  {
    status: "403",
    body: '{"ok":false,"error":"app_not_allowed"}',
    meaning:
      "Unknown or disabled appId, a browser Origin not in the app's origins (origin_not_allowed), or an upload for a public repository (private_repo_only).",
  },
  {
    status: "404",
    body: '{"ok":false,"error":"not_found"}',
    meaning: "Path is not /v2/feedback, /v2/uploads, or a /v2/s/, /v2/a/, or /v2/v/ media route.",
  },
  {
    status: "405",
    body: '{"ok":false,"error":"method_not_allowed"}',
    meaning:
      "Method is not POST or OPTIONS on the API routes, or not GET or HEAD on a media route.",
  },
  {
    status: "413",
    body: '{"ok":false,"error":"payload_too_large"}',
    meaning: "A JSON body over 16,384 bytes, or a multipart body over 1,050,624 bytes.",
  },
  {
    status: "415",
    body: '{"ok":false,"error":"unsupported_media_type"}',
    meaning: "Content-Type is not application/json or multipart/form-data.",
  },
  {
    status: "429",
    body: '{"ok":false,"error":"rate_limited"}',
    meaning:
      "Limit hit: 3 reports per 60 s per install, 20 per 60 s per app, or 3 upload requests per 60 s per install. Includes Retry-After.",
  },
  {
    status: "502",
    body: '{"ok":false,"error":"upstream_failed"}',
    meaning: "GitHub or R2 failed. Clients keep the local draft and retry later.",
  },
  {
    status: "503",
    body: '{"ok":false,"error":"uploads_not_configured"}',
    meaning: "/v2/uploads only. The Worker has no R2 API token. Set the R2 values and redeploy.",
  },
] as const;

// ---------------------------------------------------------------------------
// Per-platform SDK docs. One data model feeds the HTML sub-pages (SdkDocPage.astro)
// and the Markdown twins (agent-content.ts). Every snippet is checked against the SDK repo.
// ---------------------------------------------------------------------------

/** Summary line of the /docs.md twin. HTML meta tags come from seo-content.ts. */
export const DOCS_DESCRIPTION =
  "Pick an SDK guide for iOS, Android, Flutter, or React Native. Then self-host the Worker, create the GitHub App, set apps.json, and read the API contract.";

export type PlatformId = "ios" | "android" | "flutter" | "react-native";

export type DocLang =
  | "swift"
  | "kotlin"
  | "kts"
  | "dart"
  | "tsx"
  | "json"
  | "bash"
  | "yaml"
  | "xml";

export interface DocCode {
  readonly title: string;
  readonly meta?: string;
  readonly lang: DocLang;
  readonly code: string;
}

export interface DocBlock {
  readonly intro: string;
  readonly code: readonly DocCode[];
  readonly notes?: readonly string[];
}

export interface TroubleRow {
  readonly problem: string;
  readonly fix: string;
}

export interface PlatformDoc {
  readonly id: PlatformId;
  readonly name: string;
  readonly routeId: SiteRouteId;
  readonly markdownRouteId: SiteRouteId;
  /** Summary line of the .md twin. HTML meta tags come from seo-content.ts. */
  readonly description: string;
  /** One line for the platform chooser on /docs. */
  readonly tagline: string;
  readonly intro: string;
  readonly requirements: readonly string[];
  readonly install: DocBlock;
  readonly configure: DocBlock;
  readonly open: DocBlock;
  readonly triggers: DocBlock;
  readonly voice: DocBlock;
  readonly video: DocBlock;
  readonly permissions: DocBlock & { readonly items: readonly VoiceInputItem[] };
  readonly troubleshooting: readonly TroubleRow[];
}

const WORKER_URL = "https://feedback.example.com";

const IOS_PACKAGE_SNIPPET = `// Package.swift
dependencies: [
    .package(url: "https://github.com/FeedbackDuck/sdk", from: "${SDK_VERSION}"),
],
targets: [
    .target(
        name: "YourApp",
        dependencies: [.product(name: "FeedbackDuck", package: "sdk")]
    ),
]`;

const IOS_XCODEGEN_SNIPPET = `# project.yml
packages:
  FeedbackDuck:
    url: https://github.com/FeedbackDuck/sdk
    from: ${SDK_VERSION}

targets:
  YourApp:
    dependencies:
      - package: FeedbackDuck`;

export const IOS_CONFIG_SNIPPET = `import FeedbackDuck
import SwiftUI

@main
struct MyApp: App {
  init() {
    FeedbackDuck.configure(
      FeedbackDuckConfig(
        appId: "my-app-ios",
        appName: "My App",
        endpoint: URL(string: "${WORKER_URL}")!
      )
    )
  }

  var body: some Scene {
    WindowGroup {
      ContentView().feedbackDuck()
    }
  }
}`;

const IOS_OPTIONS_SNIPPET = `FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: URL(string: "${WORKER_URL}")!,
  fields: FeedbackDuckFields(
    title: .required,
    email: .optional,
    screenshot: .optional,
    markup: true,
    voice: .off,
    video: .off
  ),
  types: [
    FeedbackDuckTypeOption(kind: .bug, label: "Problem", icon: "exclamationmark.triangle"),
    FeedbackDuckTypeOption(kind: .idea, label: "Request"),
  ],
  sounds: FeedbackDuckSounds(enabled: true, open: .bundled, sent: .bundled),
  strings: ["feedback.row.title": "Send a note to {app}"]
)`;

const IOS_OPEN_SNIPPET = `Button("Send feedback") {
  FeedbackDuck.present()
}`;

const IOS_TRIGGER_SNIPPET = `FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: URL(string: "${WORKER_URL}")!,
  bubble: .on,        // .off, .beta (default), or .on
  shake: .beta,
  bubbleBottomInset: 120
)`;

const IOS_VOICE_SNIPPET = `FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: URL(string: "${WORKER_URL}")!,
  fields: FeedbackDuckFields(voice: .optional)
)`;

const IOS_VIDEO_SNIPPET = `FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: URL(string: "${WORKER_URL}")!,
  fields: FeedbackDuckFields(video: .optional)
)`;

const IOS_INFO_PLIST_SNIPPET = `<key>NSMicrophoneUsageDescription</key>
<string>Record an optional voice note for your feedback report.</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Transcribe your voice note on this device into the feedback message.</string>`;

const ANDROID_APPLICATION_SNIPPET = `class MyApp : Application() {
  override fun onCreate() {
    super.onCreate()
    FeedbackDuck.configure(
      this,
      FeedbackDuckConfig(
        appId = "my-app-android",
        appName = "My App",
        endpoint = "${WORKER_URL}",
      ),
    )
  }
}`;

const ANDROID_MANIFEST_APP_SNIPPET = `<application
    android:name=".MyApp"
    ... />`;

const ANDROID_ACTIVITY_SNIPPET = `class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    setContent {
      FeedbackDuckHost { AppContent() }
    }
  }
}`;

const ANDROID_OPTIONS_SNIPPET = `FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "${WORKER_URL}",
  fields = FeedbackDuckFields(
    title = FeedbackDuckFieldMode.Required,
    email = FeedbackDuckFieldMode.Optional,
    screenshot = FeedbackDuckFieldMode.Optional,
    markup = true,
    voice = FeedbackDuckVoiceMode.Off,
    video = FeedbackDuckVideoMode.Off,
  ),
  types = listOf(
    // icon takes any Compose ImageVector
    FeedbackDuckTypeOption(FeedbackDuckTypeKind.Bug, label = "Problem", icon = Icons.Default.Warning),
    FeedbackDuckTypeOption(FeedbackDuckTypeKind.Idea, label = "Request"),
  ),
  sounds = FeedbackDuckSounds(
    enabled = true,
    open = FeedbackDuckSoundSource.Bundled,
    sent = FeedbackDuckSoundSource.Bundled,
  ),
  strings = mapOf("feedback.row.title" to "Send a note to {app}"),
)`;

const ANDROID_OPEN_SNIPPET = `val context = LocalContext.current
Button(onClick = { FeedbackDuck.present(context) }) {
  Text("Send feedback")
}`;

const ANDROID_TRIGGER_SNIPPET = `FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "${WORKER_URL}",
  bubble = FeedbackDuckTrigger.On,   // Off, Beta (default), or On
  shake = FeedbackDuckTrigger.Beta,
  bubbleBottomInset = 120.dp,
)`;

const ANDROID_VOICE_SNIPPET = `FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "${WORKER_URL}",
  fields = FeedbackDuckFields(voice = FeedbackDuckVoiceMode.Optional),
)`;

const ANDROID_VIDEO_SNIPPET = `FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "${WORKER_URL}",
  fields = FeedbackDuckFields(video = FeedbackDuckVideoMode.Optional),
)`;

const ANDROID_RECORD_AUDIO_SNIPPET = `<uses-permission android:name="android.permission.RECORD_AUDIO" />`;

const FLUTTER_PLATFORM_ANDROID_SNIPPET = `// android/app/build.gradle.kts
android {
    compileSdk = 36
    defaultConfig {
        minSdk = 26
    }
}`;

const FLUTTER_MAIN_SNIPPET = `import 'package:feedback_duck/feedback_duck.dart';
import 'package:flutter/widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await FeedbackDuck.configure(
    const FeedbackDuckConfig(
      appId: 'my-app-flutter',
      appName: 'My App',
      endpoint: '${WORKER_URL}',
    ),
  );
  runApp(const MyApp());
}`;

const FLUTTER_OPTIONS_SNIPPET = `const FeedbackDuckConfig(
  appId: 'my-app-flutter',
  appName: 'My App',
  endpoint: '${WORKER_URL}',
  fields: FeedbackDuckFields(
    title: FeedbackDuckFieldMode.required,
    email: FeedbackDuckFieldMode.optional,
    screenshot: FeedbackDuckFieldMode.optional,
    markup: true,
    voice: FeedbackDuckVoiceMode.off,
    video: FeedbackDuckVideoMode.off,
  ),
  types: [
    FeedbackDuckTypeOption(
      kind: FeedbackDuckTypeKind.bug,
      label: 'Problem',
      icon: FeedbackDuckTypeIcon(ios: 'exclamationmark.triangle', android: 'warning'),
    ),
    FeedbackDuckTypeOption(kind: FeedbackDuckTypeKind.idea, label: 'Request'),
  ],
  strings: {'feedback.row.title': 'Send a note to {app}'},
)`;

const FLUTTER_OPEN_SNIPPET = `ElevatedButton(
  onPressed: () => FeedbackDuck.present(),
  child: const Text('Send feedback'),
)`;

const FLUTTER_STATE_SNIPPET = `ValueListenableBuilder<FeedbackDuckState>(
  valueListenable: FeedbackDuck.state,
  builder: (context, state, _) => SwitchListTile(
    title: const Text('Show feedback button'),
    value: state.bubbleEnabled,
    onChanged: (value) => FeedbackDuck.setBubbleEnabled(value),
  ),
)`;

const FLUTTER_OVERLAY_SNIPPET = `// configure attaches the overlay by default. Turn that off to attach it yourself:
await FeedbackDuck.configure(config, attachOverlay: false);
await FeedbackDuck.attachOverlay();

// Remove the overlay later:
await FeedbackDuck.detachOverlay();`;

const FLUTTER_VOICE_SNIPPET = `const FeedbackDuckConfig(
  appId: 'my-app-flutter',
  appName: 'My App',
  endpoint: '${WORKER_URL}',
  fields: FeedbackDuckFields(voice: FeedbackDuckVoiceMode.optional),
)`;

const FLUTTER_VIDEO_SNIPPET = `const FeedbackDuckConfig(
  appId: 'my-app-flutter',
  appName: 'My App',
  endpoint: '${WORKER_URL}',
  fields: FeedbackDuckFields(video: FeedbackDuckVideoMode.optional),
)`;

const RN_RUN_CMD = `npx expo prebuild --clean
npx expo run:ios
npx expo run:android`;

const RN_BARE_CMD = `npx install-expo-modules@latest
npm install https://github.com/FeedbackDuck/sdk/releases/download/${SDK_TAG}/feedback-duck-react-native-${SDK_VERSION}.tgz
cd ios && pod install`;

const RN_APP_SNIPPET = `import { useEffect } from 'react';
import { Button } from 'react-native';
import { FeedbackDuck, useFeedbackDuckState } from '@feedback-duck/react-native';

export function App() {
  const state = useFeedbackDuckState();

  useEffect(() => {
    FeedbackDuck.configure({
      appId: 'my-app-expo',
      appName: 'My App',
      endpoint: '${WORKER_URL}',
      bubble: 'beta',
      shake: 'beta',
      fields: { title: 'optional', email: 'optional', screenshot: 'optional', markup: true, voice: 'off', video: 'off' },
      types: [
        { kind: 'bug', label: 'Problem', icon: { ios: 'exclamationmark.triangle', android: 'warning' } },
        { kind: 'idea', label: 'Request' },
      ],
    });
  }, []);

  return <Button title="Send feedback" onPress={() => FeedbackDuck.present()} />;
}`;

const RN_STATE_SNIPPET = `const state = useFeedbackDuckState();
// { bubbleEnabled, shakeEnabled, hasWaitingDraft, isPresented }

<Switch
  value={state.bubbleEnabled}
  onValueChange={(value) => FeedbackDuck.setBubbleEnabled(value)}
/>`;

const RN_OVERLAY_SNIPPET = `// configure attaches the overlay unless you pass attachOverlay: false.
FeedbackDuck.configure({ ...config, attachOverlay: false });
FeedbackDuck.attachOverlay();

// Remove the overlay later:
FeedbackDuck.detachOverlay();`;

const RN_VOICE_PLUGIN_SNIPPET = `{
  "expo": {
    "plugins": [
      [
        "@feedback-duck/react-native",
        {
          "voice": true,
          "microphonePermission": "Allow this app to record voice notes for feedback.",
          "speechRecognitionPermission": "Allow this app to transcribe voice notes on your device."
        }
      ]
    ]
  }
}`;

const RN_VOICE_CONFIG_SNIPPET = `FeedbackDuck.configure({
  appId: 'my-app-expo',
  appName: 'My App',
  endpoint: '${WORKER_URL}',
  fields: { voice: 'optional' },
});`;

const RN_VIDEO_CONFIG_SNIPPET = `FeedbackDuck.configure({
  appId: 'my-app-expo',
  appName: 'My App',
  endpoint: '${WORKER_URL}',
  fields: { video: 'optional' },
});`;

const VIDEO_COMMON_NOTES = [
  "Up to 30 s of H.264 video (muted by default; set fields.videoAudio to true for opt-in mono AAC microphone narration). Over 4 MiB, the SDK re-encodes once, then offers Trim to the last 20 s.",
  "A report with a video may have an empty message. R2 keeps the clip for 90 days. Needs Worker 4.0.0 or later.",
] as const;

const STORE_LABEL_ITEMS: readonly VoiceInputItem[] = [
  {
    label: "Photos",
    text: "The screenshot field is optional by default. When it is not off, add Photos (optional, user-initiated) to the App Store privacy form and to the Google Play Data safety form.",
  },
  {
    label: "Audio",
    text: 'When fields.voice is optional or fields.videoAudio is true on a private repository, add Apple "Audio Data" and Google Play "Voice or sound recordings" (optional, user-initiated, app functionality, not linked, no tracking). On-device transcription alone adds no store label.',
  },
  {
    label: "Video",
    text: 'When fields.video is optional, add Apple "Photos or Videos" and Google Play "Videos" (optional, user-initiated, app functionality, no tracking). With fields.videoAudio left false (default), the clip carries no microphone audio and needs no Audio Data label.',
  },
  {
    label: "Privacy page",
    text: "Tell your users that Feedback Duck stores attached screenshots, voice notes, and videos in Cloudflare R2 for 90 days. This applies to private repositories only.",
  },
] as const;

const COMMON_TROUBLE: readonly TroubleRow[] = [
  {
    problem: "The Worker answers 403 app_not_allowed.",
    fix: "Add the appId to apps.json, set enabled to true, and redeploy the Worker. Check the spelling of the appId.",
  },
  {
    problem: "The SDK logs one error about the endpoint and does nothing.",
    fix: "Pass the base Worker URL, for example https://feedback.example.com. Use https, a host, no path, no user info, and no spaces. A bad endpoint turns the SDK off.",
  },
  {
    problem: "I see two floating bubbles.",
    fix: "Use one host path only. Use the root modifier or attachOverlay, never both.",
  },
  {
    problem: "Reports with media fail, or the form says the app can't receive attachments.",
    fix: "SDK 3.2.0 needs Worker 4.0.0 or later with the R2 API token set. A 503 uploads_not_configured means the token is missing. Upgrade the Worker first.",
  },
] as const;

function betaRow(builds: string): TroubleRow {
  return {
    problem: "The bubble does not show in my release build.",
    fix: `The default for bubble and shake is beta. Beta is ON in ${builds} only. Set bubble and shake to on to show them in every build.`,
  };
}

const BETA_ROW_APPLE = betaRow("debug and TestFlight builds");
const BETA_ROW_ANDROID = betaRow("debuggable builds");
const BETA_ROW_CROSS = betaRow(
  "debug and TestFlight builds on iOS and in debuggable builds on Android",
);

export const PLATFORM_DOCS: readonly PlatformDoc[] = [
  {
    id: "ios",
    name: "iOS (Swift)",
    routeId: "docsIos",
    markdownRouteId: "docsIosMarkdown",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Swift or SwiftUI app. Install the package, set it up, and send each report as a GitHub issue.",
    tagline: "Swift 6 package for SwiftUI and UIKit. iOS 17 or later.",
    intro:
      "Add the Swift package, call configure once at launch, and add one modifier to your root view. The SDK then draws the floating bubble, the shake trigger, and the native form.",
    requirements: [
      "iOS 17 or later, Swift 6 (Xcode 16 or later).",
      "A SwiftUI root view. A UIKit app uses attachOverlay instead.",
      "Your own HTTPS Worker URL and an appId in apps.json.",
      "Live voice text needs iOS 26 or later. Older versions record audio only.",
    ],
    install: {
      intro: `In Xcode, choose File, then Add Package Dependencies. Paste the package URL, pick the rule Up to Next Major Version from ${SDK_VERSION}, and add the FeedbackDuck product to your app target. Or edit the manifest by hand.`,
      code: [
        {
          title: "Swift Package Manager",
          meta: `https://github.com/FeedbackDuck/sdk · ${SDK_TAG}`,
          lang: "swift",
          code: IOS_PACKAGE_SNIPPET,
        },
        {
          title: "XcodeGen",
          meta: "project.yml, then xcodegen generate",
          lang: "yaml",
          code: IOS_XCODEGEN_SNIPPET,
        },
      ],
      notes: [
        "The package has no third-party dependency. It ships PrivacyInfo.xcprivacy for you.",
        "Do not edit project.pbxproj by hand. Use Xcode or XcodeGen.",
      ],
    },
    configure: {
      intro:
        "Call FeedbackDuck.configure once at launch. Then add .feedbackDuck() to your root view. The modifier installs the bubble, the shake trigger, and the form presenter.",
      code: [
        {
          title: "Minimal setup",
          meta: "SwiftUI App",
          lang: "swift",
          code: IOS_CONFIG_SNIPPET,
        },
        {
          title: "Common options",
          meta: "fields, types, sounds, strings",
          lang: "swift",
          code: IOS_OPTIONS_SNIPPET,
        },
      ],
      notes: [
        "Pass the base Worker URL only. The SDK posts to <endpoint>/v2/feedback.",
        "appId must match ^[a-z0-9-]+$ and exist in apps.json.",
      ],
    },
    open: {
      intro:
        "Call FeedbackDuck.present() from any button, for example a Settings row. The call is silent. The quack sound plays only for a bubble tap or a shake. Call configure first. In a debug build, present before configure stops the app with an assertion.",
      code: [
        {
          title: "Settings row",
          meta: "SwiftUI",
          lang: "swift",
          code: IOS_OPEN_SNIPPET,
        },
      ],
      notes: [
        "Read FeedbackDuck.state for bubbleEnabled, shakeEnabled, hasWaitingDraft, and isPresented. Call FeedbackDuck.setBubbleEnabled(_:) and setShakeEnabled(_:) from your own settings screen. Each call saves the user choice.",
      ],
    },
    triggers: {
      intro:
        "bubble and shake each take .off, .beta, or .on. The default .beta turns the trigger ON in TestFlight and debug builds and OFF in App Store builds. The choice of the user always wins. A UIKit app has no SwiftUI root. Call attachOverlay once at launch instead of the modifier.",
      code: [
        {
          title: "Trigger defaults",
          meta: "bubble, shake, bubbleBottomInset",
          lang: "swift",
          code: IOS_TRIGGER_SNIPPET,
        },
        { ...OVERLAY_SNIPPETS[0], lang: "swift" },
      ],
      notes: [OVERLAY_HOST_PATH_NOTE],
    },
    voice: {
      intro: `${VOICE_INPUT_SUMMARY} iOS 26 or later streams live text from SpeechAnalyzer on the device. Older iOS versions record audio only.`,
      code: [
        {
          title: "Turn on voice input",
          meta: "fields.voice",
          lang: "swift",
          code: IOS_VOICE_SNIPPET,
        },
      ],
      notes: [
        "One voice note is an AAC .m4a file, up to 2:00 and 524,288 bytes. The user must turn on Attach my voice note before audio leaves the phone.",
      ],
    },
    video: {
      intro: `${VIDEO_SUMMARY} iOS records with ReplayKit. The first recording shows the system consent alert.`,
      code: [
        {
          title: "Turn on screen video",
          meta: "fields.video",
          lang: "swift",
          code: IOS_VIDEO_SNIPPET,
        },
      ],
      notes: [
        ...VIDEO_COMMON_NOTES,
        "Record screen hides when ReplayKit is not available, for example on the iOS simulator. Test on a device.",
      ],
    },
    permissions: {
      intro:
        "Add both keys to Info.plist when fields.voice is optional, or NSMicrophoneUsageDescription when fields.videoAudio is true. Muted screen video needs no Info.plist key. The SDK asks for access on the first mic tap or audio-enabled recording. If the user says no, the form falls back cleanly without crashing.",
      code: [
        {
          title: "Info.plist keys",
          meta: "NSMicrophoneUsageDescription · NSSpeechRecognitionUsageDescription",
          lang: "xml",
          code: IOS_INFO_PLIST_SNIPPET,
        },
      ],
      items: STORE_LABEL_ITEMS,
    },
    troubleshooting: [
      BETA_ROW_APPLE,
      ...COMMON_TROUBLE,
      {
        problem: "Shake does nothing.",
        fix: "Shake is ignored while the keyboard is open. A host responder that overrides motionEnded and skips super also blocks it. Call super in that override.",
      },
      {
        problem: "The mic button is missing.",
        fix: "Set fields.voice to optional. A public repository forces voice off. Check that both Info.plist keys exist.",
      },
      {
        problem: "Record screen is missing.",
        fix: "Set fields.video to optional on a private repository. ReplayKit is not available on the simulator, so test on a device.",
      },
    ],
  },
  {
    id: "android",
    name: "Android (Jetpack Compose)",
    routeId: "docsAndroid",
    markdownRouteId: "docsAndroidMarkdown",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Kotlin and Jetpack Compose app. Set up Gradle and voice, and send each report as a GitHub issue.",
    tagline: "Kotlin and Jetpack Compose, with a Views overlay. minSdk 26.",
    intro:
      "Add the SDK as a Git submodule, include it as a Gradle composite build, call configure in Application.onCreate, and wrap your root content in FeedbackDuckHost.",
    requirements: [
      "minSdk 26, compileSdk 36 or later, JDK 21.",
      "Gradle 9.2.1 or later, Android Gradle Plugin 9.0.1 or later, Kotlin 2.2.10 or later.",
      "Jetpack Compose in the host app. A Views app uses attachOverlay instead.",
      "Your own HTTPS Worker URL and an appId in apps.json.",
      "Live voice text needs Android 13 (API 33) or later.",
    ],
    install: {
      intro:
        "Add the repository as a submodule and check out the release tag. Then include the build in settings.gradle.kts and add the dependency. Maven Central coordinates come later.",
      code: [
        {
          title: "Git submodule",
          meta: `Tag ${SDK_TAG}`,
          lang: "bash",
          code: ANDROID_INSTALL_CMD,
        },
        {
          title: "Gradle composite build",
          meta: "settings.gradle.kts and app/build.gradle.kts",
          lang: "kts",
          code: ANDROID_GRADLE_SNIPPET,
        },
      ],
      notes: [
        "CI must fetch submodules. For GitHub Actions, set submodules: recursive in actions/checkout.",
        "The Gradle module is :sdk. The old :feedbackduck name no longer exists.",
      ],
    },
    configure: {
      intro:
        "Call FeedbackDuck.configure in Application.onCreate. If the app has no Application class, create one and set android:name in the manifest. Wrap the root content in FeedbackDuckHost. Call enableEdgeToEdge() so the bubble tracks the keyboard.",
      code: [
        {
          title: "Application class",
          meta: "Application.onCreate",
          lang: "kotlin",
          code: ANDROID_APPLICATION_SNIPPET,
        },
        {
          title: "Register the class",
          meta: "AndroidManifest.xml",
          lang: "xml",
          code: ANDROID_MANIFEST_APP_SNIPPET,
        },
        {
          title: "Host Activity",
          meta: "enableEdgeToEdge + FeedbackDuckHost",
          lang: "kotlin",
          code: ANDROID_ACTIVITY_SNIPPET,
        },
        {
          title: "Common options",
          meta: "fields, types, sounds, strings",
          lang: "kotlin",
          code: ANDROID_OPTIONS_SNIPPET,
        },
      ],
      notes: [
        "Pass the base Worker URL only. The SDK posts to <endpoint>/v2/feedback.",
        "appId must match ^[a-z0-9-]+$ and exist in apps.json.",
      ],
    },
    open: {
      intro:
        "Call FeedbackDuck.present(context) from any button, for example a Settings row. The call is silent. The quack sound plays only for a bubble tap or a shake. Call configure first. In a debug build, present before configure fails a check.",
      code: [
        {
          title: "Settings row",
          meta: "Compose",
          lang: "kotlin",
          code: ANDROID_OPEN_SNIPPET,
        },
      ],
      notes: [
        "Collect FeedbackDuck.state (a StateFlow) for bubbleEnabled, shakeEnabled, hasWaitingDraft, and isPresented. Call FeedbackDuck.setBubbleEnabled and setShakeEnabled from your own settings screen.",
      ],
    },
    triggers: {
      intro:
        "bubble and shake each take Off, Beta, or On. The default Beta turns the trigger ON in debuggable builds and OFF in release builds. The choice of the user always wins. On a Firebase Test Lab device, where Google Play pre-launch reports run, bubble, shake, and present() stay off, so the robot crawler sends no reports. Shake uses the accelerometer and runs only while your Activity is resumed. A Views app has no Compose root. Call attachOverlay in Activity.onCreate instead of FeedbackDuckHost.",
      code: [
        {
          title: "Trigger defaults",
          meta: "bubble, shake, bubbleBottomInset",
          lang: "kotlin",
          code: ANDROID_TRIGGER_SNIPPET,
        },
        { ...OVERLAY_SNIPPETS[1], lang: "kotlin" },
      ],
      notes: [
        "attachOverlay works with ComponentActivity, ReactActivity, FlutterActivity, FlutterFragmentActivity, and plain Activity. It is safe to call from any thread.",
        OVERLAY_HOST_PATH_NOTE,
      ],
    },
    voice: {
      intro: `${VOICE_INPUT_SUMMARY} Android 13 or later streams live text from the on-device SpeechRecognizer. Older versions record audio only.`,
      code: [
        {
          title: "Turn on voice input",
          meta: "fields.voice",
          lang: "kotlin",
          code: ANDROID_VOICE_SNIPPET,
        },
      ],
      notes: [
        "One voice note is an AAC .m4a file, up to 2:00 and 524,288 bytes. The user must turn on Attach my voice note before audio leaves the phone.",
      ],
    },
    video: {
      intro: `${VIDEO_SUMMARY} Android composites the app windows with PixelCopy, so it needs no MediaProjection prompt.`,
      code: [
        {
          title: "Turn on screen video",
          meta: "fields.video",
          lang: "kotlin",
          code: ANDROID_VIDEO_SNIPPET,
        },
      ],
      notes: [
        ...VIDEO_COMMON_NOTES,
        "The clip includes SurfaceView content such as maps, video players, and Flutter views.",
      ],
    },
    permissions: {
      intro:
        "Declare RECORD_AUDIO in your app manifest when fields.voice is optional or fields.videoAudio is true. Muted screen video needs no permission. Without RECORD_AUDIO the form hides the voice mic button and records screen video muted. The SDK manifest already merges INTERNET, the speech service queries entry, and FeedbackDuckActivity into your app.",
      code: [
        {
          title: "AndroidManifest.xml",
          meta: "android.permission.RECORD_AUDIO",
          lang: "xml",
          code: ANDROID_RECORD_AUDIO_SNIPPET,
        },
      ],
      items: STORE_LABEL_ITEMS,
    },
    troubleshooting: [
      BETA_ROW_ANDROID,
      ...COMMON_TROUBLE,
      {
        problem: "Gradle cannot find the feedback-duck-sdk/android build.",
        fix: "Run git submodule update --init. In CI, set submodules: recursive in actions/checkout.",
      },
      {
        problem: "The bubble hides behind the keyboard or tracks it badly.",
        fix: "Call enableEdgeToEdge() in the host Activity before setContent.",
      },
      {
        problem: "The mic button is missing.",
        fix: "Set fields.voice to Optional and declare RECORD_AUDIO. A public repository forces voice off.",
      },
      {
        problem: "Record screen is missing.",
        fix: "Set fields.video to FeedbackDuckVideoMode.Optional. A public repository forces video off.",
      },
      {
        problem: "Gradle sync fails on a version check.",
        fix: "Use Gradle 9.2.1 or later, AGP 9.0.1 or later, Kotlin 2.2.10 or later, and JDK 21.",
      },
    ],
  },
  {
    id: "flutter",
    name: "Flutter",
    routeId: "docsFlutter",
    markdownRouteId: "docsFlutterMarkdown",
    description:
      "Add the Feedback Duck in-app feedback SDK to a Flutter app. Install the Git plugin, set up iOS and Android, and send each report as a GitHub issue.",
    tagline: "Git plugin that opens the native iOS and Android form.",
    intro:
      "The Flutter plugin bridges to the native iOS and Android UI. It adds no second copy of the form. There is no pub.dev package. Install the plugin from Git.",
    requirements: [
      "Flutter 3.44 or later, Dart 3.8 or later.",
      "iOS deployment target 17.0 or later (SwiftPM or CocoaPods).",
      "Android minSdk 26, compileSdk 36, AGP 9 or later with built-in Kotlin, JDK 17 or later.",
      "Your own HTTPS Worker URL and an appId in apps.json.",
    ],
    install: {
      intro:
        "Add the Git dependency to pubspec.yaml with path: flutter and the release tag. Run flutter pub get. Then set the iOS and Android minimum versions.",
      code: [
        {
          title: "pubspec.yaml",
          meta: `path: flutter · ref: ${SDK_TAG}`,
          lang: "yaml",
          code: FLUTTER_INSTALL_SNIPPET,
        },
        {
          title: "Android minimum versions",
          meta: "android/app/build.gradle.kts",
          lang: "kts",
          code: FLUTTER_PLATFORM_ANDROID_SNIPPET,
        },
      ],
      notes: [
        "Set the iOS deployment target to 17.0 in ios/Runner.xcodeproj. Change ios/Podfile too if you turned off SwiftPM.",
      ],
    },
    configure: {
      intro:
        "Call FeedbackDuck.configure once at app start. It attaches the floating bubble and the shake overlay for you. Do not add a native root modifier.",
      code: [
        {
          title: "main.dart",
          meta: "FeedbackDuck.configure",
          lang: "dart",
          code: FLUTTER_MAIN_SNIPPET,
        },
        {
          title: "Common options",
          meta: "fields, types, strings",
          lang: "dart",
          code: FLUTTER_OPTIONS_SNIPPET,
        },
      ],
      notes: [
        "Pass the base Worker URL only. An invalid endpoint logs an error and turns the SDK off without a crash.",
        "Config groups are fields, types, sounds, strings, theme, and publicRepo. Read the full list on the overview page.",
      ],
    },
    open: {
      intro:
        "Call FeedbackDuck.present() from any button. Use FeedbackDuck.state with a ValueListenableBuilder, or listen to FeedbackDuck.stateStream, to follow the bubble toggle and waiting drafts.",
      code: [
        {
          title: "Settings row",
          meta: "FeedbackDuck.present",
          lang: "dart",
          code: FLUTTER_OPEN_SNIPPET,
        },
        {
          title: "Bubble toggle",
          meta: "FeedbackDuck.state",
          lang: "dart",
          code: FLUTTER_STATE_SNIPPET,
        },
      ],
      notes: ["Call FeedbackDuck.setShakeEnabled(bool) in the same way for the shake trigger."],
    },
    triggers: {
      intro:
        "bubble and shake take FeedbackDuckTrigger.off, beta, or on. The default beta turns the trigger ON in debug and TestFlight builds only. configure attaches the overlay by default. Pass attachOverlay: false to control it yourself.",
      code: [
        {
          title: "Manual overlay control",
          meta: "attachOverlay · detachOverlay",
          lang: "dart",
          code: FLUTTER_OVERLAY_SNIPPET,
        },
      ],
      notes: [
        "The wrapper calls attachOverlay on the native side. Do not add .feedbackDuck() or FeedbackDuckHost in the iOS or Android project.",
      ],
    },
    voice: {
      intro: `${VOICE_INPUT_SUMMARY} Set the mode in Dart, then add the native permission strings below.`,
      code: [
        {
          title: "Turn on voice input",
          meta: "FeedbackDuckVoiceMode.optional",
          lang: "dart",
          code: FLUTTER_VOICE_SNIPPET,
        },
      ],
      notes: [
        "iOS 26 or later and Android 13 or later stream live text on the device. Older versions record audio only.",
      ],
    },
    video: {
      intro: `${VIDEO_SUMMARY} The recorder runs in the native SDK, not in Dart.`,
      code: [
        {
          title: "Turn on screen video",
          meta: "FeedbackDuckVideoMode.optional",
          lang: "dart",
          code: FLUTTER_VIDEO_SNIPPET,
        },
      ],
      notes: [
        ...VIDEO_COMMON_NOTES,
        "iOS hides Record screen when ReplayKit is not available, for example on the simulator.",
      ],
    },
    permissions: {
      intro:
        "Add the iOS keys to ios/Runner/Info.plist and RECORD_AUDIO to android/app/src/main/AndroidManifest.xml when voice is optional (or NSMicrophoneUsageDescription and RECORD_AUDIO when videoAudio is true). Muted screen video needs no microphone permission. The plugin merges INTERNET, the speech queries entry, and FeedbackDuckActivity on Android for you.",
      code: [
        {
          title: "ios/Runner/Info.plist",
          meta: "iOS permission strings",
          lang: "xml",
          code: IOS_INFO_PLIST_SNIPPET,
        },
        {
          title: "AndroidManifest.xml",
          meta: "android.permission.RECORD_AUDIO",
          lang: "xml",
          code: ANDROID_RECORD_AUDIO_SNIPPET,
        },
      ],
      items: STORE_LABEL_ITEMS,
    },
    troubleshooting: [
      BETA_ROW_CROSS,
      ...COMMON_TROUBLE,
      {
        problem: "pub get cannot find feedback_duck.",
        fix: "Use the Git dependency with path: flutter and a release tag. The package is not on pub.dev.",
      },
      {
        problem: "The iOS build fails on the deployment target.",
        fix: "Set the iOS deployment target to 17.0 in ios/Runner.xcodeproj and in ios/Podfile if you use CocoaPods.",
      },
      {
        problem: "The Android build fails on minSdk or compileSdk.",
        fix: "Set minSdk = 26 and compileSdk = 36 in android/app/build.gradle.kts. Use AGP 9 or later and JDK 17 or later.",
      },
    ],
  },
  {
    id: "react-native",
    name: "React Native / Expo",
    routeId: "docsReactNative",
    markdownRouteId: "docsReactNativeMarkdown",
    description:
      "Add the Feedback Duck in-app feedback SDK to a React Native or Expo app. Install the tarball and plugin, and send each report as a GitHub issue.",
    tagline: "Release tarball and Expo config plugin. Needs a dev build.",
    intro:
      "The React Native module opens the native iOS and Android form. It does not rebuild the form in JavaScript. There is no npm registry package. Install the release tarball.",
    requirements: [
      "Expo SDK 58 or later with React Native 0.88 or later (New Architecture).",
      "Node 22.13 or later (or 24.3 or later).",
      "iOS 17 or later, Android minSdk 26 or later.",
      "A development build. Expo Go does not work.",
      "Your own HTTPS Worker URL and an appId in apps.json.",
    ],
    install: {
      intro:
        "Install the release tarball. Add the config plugin to app.json. Then generate the native projects and build a development client.",
      code: [
        {
          title: "Install the tarball",
          meta: `Expo SDK 58 · ${SDK_TAG}`,
          lang: "bash",
          code: REACT_NATIVE_INSTALL_CMD,
        },
        {
          title: "Config plugin",
          meta: "app.json",
          lang: "json",
          code: REACT_NATIVE_PLUGIN_SNIPPET,
        },
        {
          title: "Build a development client",
          meta: "expo prebuild",
          lang: "bash",
          code: RN_RUN_CMD,
        },
        {
          title: "Bare React Native",
          meta: "Expo Modules first",
          lang: "bash",
          code: RN_BARE_CMD,
        },
      ],
      notes: [
        "The plugin sets ios.deploymentTarget to at least 17.0 and android.minSdkVersion to at least 26. If you use expo-build-properties, keep those values at 17.0 and 26 or higher.",
        "npm, yarn, pnpm, and bun can install the same tarball URL.",
      ],
    },
    configure: {
      intro:
        "Call FeedbackDuck.configure at app launch. It attaches the overlay for you. Do not add a native root modifier.",
      code: [
        {
          title: "App.tsx",
          meta: "FeedbackDuck.configure",
          lang: "tsx",
          code: RN_APP_SNIPPET,
        },
      ],
      notes: [
        "Pass the base Worker URL only. An invalid endpoint logs an error and turns the SDK off without a crash.",
        "Config groups are fields, types, sounds, strings, theme, and publicRepo. Read the full list on the overview page.",
      ],
    },
    open: {
      intro:
        "Call FeedbackDuck.present() from any button. useFeedbackDuckState() returns live state. FeedbackDuck.getState() reads it once. FeedbackDuck.addStateListener(listener) subscribes and returns an object with remove().",
      code: [
        {
          title: "Live state and toggle",
          meta: "useFeedbackDuckState",
          lang: "tsx",
          code: RN_STATE_SNIPPET,
        },
      ],
      notes: [
        "Call FeedbackDuck.setBubbleEnabled(enabled) and setShakeEnabled(enabled) from your own settings screen. Each call saves the user choice.",
      ],
    },
    triggers: {
      intro:
        "bubble and shake take 'off', 'beta', or 'on'. The default 'beta' turns the trigger ON in debug and TestFlight builds only. configure attaches the overlay unless attachOverlay is false.",
      code: [
        {
          title: "Manual overlay control",
          meta: "attachOverlay · detachOverlay",
          lang: "tsx",
          code: RN_OVERLAY_SNIPPET,
        },
      ],
      notes: [
        "The module calls attachOverlay on the native side. Do not add .feedbackDuck() or FeedbackDuckHost in the iOS or Android project.",
      ],
    },
    voice: {
      intro: `${VOICE_INPUT_SUMMARY} Turn on the plugin option and the config field together.`,
      code: [
        {
          title: "Plugin with voice",
          meta: "app.json",
          lang: "json",
          code: RN_VOICE_PLUGIN_SNIPPET,
        },
        {
          title: "Config field",
          meta: "fields.voice",
          lang: "tsx",
          code: RN_VOICE_CONFIG_SNIPPET,
        },
      ],
      notes: [
        "Run npx expo prebuild --clean again after you change plugin options.",
        "iOS 26 or later and Android 13 or later stream live text on the device. Older versions record audio only.",
      ],
    },
    video: {
      intro: `${VIDEO_SUMMARY} The recorder runs in the native SDK, not in JavaScript. Muted video needs no config plugin option; set "videoAudio": true in the plugin options if you enable microphone narration.`,
      code: [
        {
          title: "Config field",
          meta: "fields.video",
          lang: "tsx",
          code: RN_VIDEO_CONFIG_SNIPPET,
        },
      ],
      notes: [
        ...VIDEO_COMMON_NOTES,
        "iOS hides Record screen when ReplayKit is not available, for example on the simulator.",
      ],
    },
    permissions: {
      intro:
        'Set "voice": true in the plugin options when you turn on voice notes, or "videoAudio": true when you turn on microphone audio inside screen video (adds only NSMicrophoneUsageDescription on iOS and android.permission.RECORD_AUDIO on Android). Muted screen video needs neither option. Use microphonePermission and speechRecognitionPermission to change the iOS text.',
      code: [],
      items: STORE_LABEL_ITEMS,
    },
    troubleshooting: [
      BETA_ROW_CROSS,
      ...COMMON_TROUBLE,
      {
        problem: "The app crashes or the module is missing in Expo Go.",
        fix: "Expo Go does not work. Run npx expo prebuild --clean and build a development client.",
      },
      {
        problem: "Install fails with a registry 404.",
        fix: "There is no npm registry package. Install the release tarball URL from GitHub.",
      },
      {
        problem: "A bare React Native build cannot find the module.",
        fix: "Run npx install-expo-modules@latest first. Then install the tarball and run pod install in ios.",
      },
      {
        problem: "The mic button is missing.",
        fix: 'Set "voice": true in the plugin, set fields.voice to optional, and run prebuild again. A public repository forces voice off.',
      },
    ],
  },
];

export function platformDoc(id: PlatformId): PlatformDoc {
  const doc = PLATFORM_DOCS.find((entry) => entry.id === id);
  if (!doc) {
    throw new Error(`Unknown platform doc: ${id}`);
  }
  return doc;
}

/** Old /docs hashes that now live on a platform page. The script on /docs reads this map. */
export const LEGACY_DOC_HASHES: Readonly<Record<string, string>> = {
  "#sdks": "/docs/ios/",
  "#android-sdk": "/docs/android/",
  "#flutter": "/docs/flutter/",
  "#react-native": "/docs/react-native/",
  "#wrappers": "/docs/flutter/",
};

/** Next steps shared by all four platform pages. */
export const SDK_NEXT_STEPS = [
  {
    label: "Self-host the Worker",
    text: "Deploy the Cloudflare Worker that receives reports.",
    href: "/docs/#self-host",
  },
  {
    label: "Create the GitHub App",
    text: "Let the Worker create issues in your repositories.",
    href: "/docs/#github-app",
  },
  {
    label: "Add your appId to apps.json",
    text: "Allow your app and set its target repository.",
    href: "/docs/#apps-json",
  },
] as const;

/** Routing rules and close sync (Worker 6.0.0 and later). Shared by /docs/ and /docs.md. */
export const ROUTING_LEAD =
  "Without rules, each report goes to every channel of its app that accepts its type. Add rules in the Routing tab of an app, or in the Shared rules tab of a product, to decide what goes out.";

export const ROUTING_TOPICS: readonly { readonly title: string; readonly body: string }[] = [
  {
    title: "Conditions",
    body: "Match the type, platform, message, email, media, video length, or app version. A rule can have up to 10 conditions, and all of them must match.",
  },
  {
    title: "Actions",
    body: "Send to all or some channels, hold for approval, keep in the inbox, or mark as spam. Held reports wait in Triage until you approve them.",
  },
  {
    title: "Order",
    body: "Product rules run before app rules. The first rule that matches decides. If no rule matches, the default action of the app applies.",
  },
  {
    title: "Close sync",
    body: "Closed as completed sets the report to Resolved. Closed as not planned or as a duplicate sets it to Archived. A reopened issue opens the report again.",
  },
];

export const CLOSE_SYNC_COMMANDS = `# Run this in your own terminal. Do not paste the secret into a chat.
# 1. Make a secret, save it in the Worker, and keep a copy
openssl rand -hex 32
bunx wrangler secret put GITHUB_WEBHOOK_SECRET

# 2. In your GitHub App settings:
#    - make the webhook active
#    - set the URL to https://<your-domain>/v2/github/webhook
#    - paste the same secret
#    - subscribe to the "Issues" event`;
