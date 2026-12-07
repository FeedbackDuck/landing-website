import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";

export interface ConfigOptionRow {
  readonly field: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly notes: string;
}

export interface MultipartPartRow {
  readonly part: string;
  readonly required: string;
  readonly contentType: string;
  readonly limit: string;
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
    "MEDIA_BASE_URL": "https://feedback.example.com"
  },
  "routes": [
    { "pattern": "feedback.example.com", "custom_domain": true }
  ]
}`;

export const R2_LIFECYCLE_CMD = `bunx wrangler r2 bucket create feedback-duck-screenshots
bunx wrangler r2 bucket lifecycle add feedback-duck-screenshots expire-shots shots/ --expire-days 180
bunx wrangler r2 bucket lifecycle add feedback-duck-screenshots expire-voice voice/ --expire-days 180`;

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
      "Flutter 3.44 or later, Dart 3.8 or later, iOS deployment target 17.0, Android minSdk 26.",
  },
  {
    platform: "React Native / Expo",
    requirement:
      "Expo SDK 58 or later, React Native 0.88 or later, Node 22.13 or later, a development build. Expo Go does not work.",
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
      "An owner/name slug for a public repository. Hides email, screenshot, and voice, shows the public warning, and offers the GitHub link.",
  },
  {
    field: "fields",
    type: "FeedbackDuckFields",
    defaultValue: ".default",
    notes:
      "Sets title, email, and screenshot to off, optional, or required. Sets markup (bool) and voice (off default, or optional).",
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
    text: "One recording makes an AAC .m4a file (max 2:00, max 524,288 bytes). The attach toggle starts off by default. Audio leaves the device only when the user turns on the toggle. Voice notes go to private repositories only and stay in R2 under voice/ for 180 days. With an attached voice note, the message may stay empty.",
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
    english: "The voice note is kept for 180 days.",
  },
  {
    key: "feedback.form.error.audio_invalid",
    english: "Remove the voice note and try again.",
  },
] as const;

export const MULTIPART_PARTS: readonly MultipartPartRow[] = [
  {
    part: "report",
    required: "yes",
    contentType: "application/json",
    limit: "16,384 bytes",
    notes:
      'JSON matching feedback.v2.schema.json ("v": 2, optional "dictated": true). Empty message is valid only with audio.',
  },
  {
    part: "screenshot",
    required: "no",
    contentType: "image/jpeg",
    limit: "460,800 bytes",
    notes: "Raw JPEG, 1 to 2048 px per side. Stored under shots/ for private repositories only.",
  },
  {
    part: "audio",
    required: "no",
    contentType: "audio/mp4",
    limit: "524,288 bytes",
    notes: "AAC .m4a voice note, 1 to 125 s. Stored under voice/ for private repositories only.",
  },
] as const;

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
      "Bad report JSON, schema violation, unknown or duplicate part, invalid:screenshot, or invalid:audio.",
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
    meaning: "Path is not /v2/feedback, /v2/s/<hex>.jpg, or /v2/a/<hex>.m4a.",
  },
  {
    status: "405",
    body: '{"ok":false,"error":"method_not_allowed"}',
    meaning:
      "Method is not POST or OPTIONS on /v2/feedback, or not GET or HEAD on /v2/s/ or /v2/a/ (Allow lists valid methods).",
  },
  {
    status: "413",
    body: '{"ok":false,"error":"payload_too_large"}',
    meaning: "Total request body exceeds 1,200,000 bytes, or the report part exceeds 16,384 bytes.",
  },
  {
    status: "415",
    body: '{"ok":false,"error":"unsupported_media_type"}',
    meaning: "Content-Type is not multipart/form-data.",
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
