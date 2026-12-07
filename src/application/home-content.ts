import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";

/** A numbered touch point on a step screenshot. x and y are percent of the image box (0 to 100). */
export interface TouchPoint {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}

export interface WorkflowStep {
  readonly tag: string;
  readonly title: string;
  readonly body: string;
  readonly command: string;
  readonly icon: "smartphone" | "square-pen" | "scan-eye" | "circle-dot";
  readonly image: string;
  readonly imageAlt: string;
  /** "phone" shows a portrait device shot. "browser" shows a landscape web capture. */
  readonly frame: "phone" | "browser";
  readonly markers: readonly TouchPoint[];
}

export interface PrivacyTile {
  readonly title: string;
  readonly body: string;
  readonly icon: "cloud-off" | "shield-check" | "timer" | "lock";
}

export interface VoiceFeature {
  readonly title: string;
  readonly body: string;
  readonly icon: "mic" | "cloud-off" | "file-audio" | "sliders-horizontal";
}

export interface ChecklistStep {
  readonly step: string;
  readonly title: string;
  readonly body: string;
  readonly command?: string;
}

export interface SdkSnippet {
  readonly title: string;
  readonly meta: string;
  readonly lang: "swift" | "kotlin";
  readonly code: string;
}

/** SDK platforms the site documents. One source for the home page and the agent files. */
export const SDK_PLATFORMS = "iOS 17+, Android minSdk 26, Flutter 3.44+, and Expo SDK 58+";

export const SDK_PLATFORM_SUMMARY =
  "Apple frameworks on iOS and AndroidX with Jetpack Compose on Android. The Flutter and React Native / Expo wrappers open the same native UI.";

/** One line for the newest SDK release, next to the 3.0.0 voice note. */
export const SDK_RELEASE_NOTE = `SDK ${SDK_TAG} adds Flutter and React Native / Expo wrappers, plus attachOverlay for UIKit and Android Views hosts.`;

/** Hero shots: real iOS Simulator and GitHub issue captures in src/assets/shots. */
export const HERO_SHOTS = {
  form: {
    path: "src/assets/shots/hero-form.png",
    alt: "Feedback Duck send feedback form on an iPhone, with the mic button under the message field",
  },
  issue: {
    path: "src/assets/shots/hero-issue.png",
    alt: "GitHub issue created from a Feedback Duck report",
  },
} as const;

export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    tag: "Step 01",
    title: "Shake or tap",
    body: "Users open Send feedback from a device shake, the floating duck, or a Settings row. The SDK captures the screen on-device and keeps it in memory.",
    command: "FeedbackDuck.present()",
    icon: "smartphone",
    image: "src/assets/shots/step-1-duck-bubble.png",
    imageAlt:
      "iPhone Backups screen with the round Feedback Duck bubble floating at the right edge, between the second and third backup rows",
    frame: "phone",
    markers: [{ x: 83.5, y: 51.8, label: "Duck bubble: tap it to open Send feedback" }],
  },
  {
    tag: "Step 02",
    title: "Write and markup",
    body: "Users pick a type, write or dictate the report, and paint black boxes over private areas. Each field is off, optional, or required.",
    command: "FeedbackDuckConfig(appId: ...)",
    icon: "square-pen",
    image: "src/assets/shots/step-2-markup.png",
    imageAlt:
      "Send feedback form with a bug title, the report text, the mic button in the message field, and an attached screenshot with a red box and a black hide bar",
    frame: "phone",
    markers: [
      { x: 87.2, y: 58.8, label: "Mic: talk and see live text in the message field" },
      {
        x: 13.6,
        y: 70.3,
        label: "Screenshot: a red box marks the problem, a black bar hides a private label",
      },
    ],
  },
  {
    tag: "Step 03",
    title: "Preview",
    body: "The preview shows every field and the marked-up screenshot before send. Public repositories show a warning banner and hide email, screenshot, and voice.",
    command: "POST /v2/feedback",
    icon: "scan-eye",
    image: "src/assets/shots/step-3-preview.png",
    imageAlt:
      "Preview screen with the bug report, the device details, and the marked-up screenshot above the Send button",
    frame: "phone",
    markers: [
      { x: 8.3, y: 40.2, label: "Also sent: phone system, app version, and language" },
      { x: 87.6, y: 81.6, label: "Screenshot: the marks burn in on the phone before send" },
    ],
  },
  {
    tag: "Step 04",
    title: "GitHub issue",
    body: "Your Worker validates the report, files a labeled issue in your repository, and returns 201. Public repositories drop email, screenshot, and audio.",
    command: '201 {"ok":true,"reportId":"..."}',
    icon: "circle-dot",
    image: "src/assets/shots/step-4-issue.png",
    imageAlt:
      "GitHub issue Upload stalls at 99% on large folders, opened by the feedbackduck bot with the report text, a device table, and the bug, from-app, and platform:ios labels",
    frame: "browser",
    markers: [
      { x: 2.6, y: 28.3, label: "Issue body: the report text and a device table" },
      { x: 69.2, y: 34.3, label: "Labels: bug, from-app, and platform:ios" },
    ],
  },
] as const;

export const SDK_SNIPPETS: readonly SdkSnippet[] = [
  {
    title: "iOS · Swift 6",
    meta: `SwiftPM ${SDK_TAG}`,
    lang: "swift",
    code: `// SwiftPM: https://github.com/FeedbackDuck/sdk (${SDK_TAG})
import FeedbackDuck

let config = FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: URL(string: "https://feedback.example.com")!,
  publicRepo: FeedbackDuckPublicRepo(slug: "my-org/my-app"),
  fields: FeedbackDuckFields(
    title: .required,
    email: .off,
    screenshot: .off,
    markup: false,
    voice: .off
  ),
  types: [
    FeedbackDuckTypeOption(kind: .bug, label: "Problem", icon: "exclamationmark.triangle"),
    FeedbackDuckTypeOption(kind: .idea, label: "Request"),
  ],
  sounds: FeedbackDuckSounds(enabled: true, open: .bundled, sent: .bundled),
  strings: ["feedback.row.title": "Send a note to {app}"]
)
FeedbackDuck.configure(config)

ContentView().feedbackDuck()`,
  },
  {
    title: "Android · Jetpack Compose",
    meta: `Gradle includeBuild · ${SDK_TAG}`,
    lang: "kotlin",
    code: `// settings.gradle.kts: includeBuild("feedback-duck-sdk/android")
// dependency: implementation("com.eslamx.feedbackduck:sdk:${SDK_VERSION}")
val config = FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "https://feedback.example.com",
  publicRepo = FeedbackDuckPublicRepo("my-org/my-app"),
  fields = FeedbackDuckFields(
    title = FeedbackDuckFieldMode.Required,
    email = FeedbackDuckFieldMode.Off,
    screenshot = FeedbackDuckFieldMode.Off,
    markup = false,
    voice = FeedbackDuckVoiceMode.Off,
  ),
  types = listOf(
    FeedbackDuckTypeOption(FeedbackDuckTypeKind.Bug, label = "Problem", icon = Icons.Default.Warning),
    FeedbackDuckTypeOption(FeedbackDuckTypeKind.Idea, label = "Request"),
  ),
  sounds = FeedbackDuckSounds(
    enabled = true,
    open = FeedbackDuckSoundSource.Bundled,
    sent = FeedbackDuckSoundSource.Bundled,
  ),
  strings = mapOf("feedback.row.title" to "Send a note to {app}"),
)
FeedbackDuck.configure(context, config)

FeedbackDuckHost { AppContent() }`,
  },
] as const;

export const PRIVACY_TILES: readonly PrivacyTile[] = [
  {
    title: "Zero Worker logs",
    body: "Workers observability and Logpush stay disabled. The Worker stores no database and keeps no report text.",
    icon: "cloud-off",
  },
  {
    title: "Public repo guard",
    body: "The Worker checks the repository private flag live. It drops email, screenshot, and audio fields on public repos.",
    icon: "shield-check",
  },
  {
    title: "180-day R2 expiry",
    body: "The SDK strips EXIF metadata on-device. Private-repo JPEGs and voice notes live in R2 under random hex keys and expire after 180 days.",
    icon: "timer",
  },
  {
    title: "Fail-closed config",
    body: "The SDK requires an HTTPS URL with a host and no whitespace. Bad endpoints log once and disable the SDK.",
    icon: "lock",
  },
] as const;

export const VOICE_FEATURES: readonly VoiceFeature[] = [
  {
    title: "Tap the mic, see live text",
    body: "The user taps the mic and talks once. The message field fills as they speak, so they can fix a word before send.",
    icon: "mic",
  },
  {
    title: "Transcription on the device",
    body: "iOS 26+ uses SpeechAnalyzer. Android 13+ uses the on-device SpeechRecognizer. No server and no cloud speech API.",
    icon: "cloud-off",
  },
  {
    title: "Optional voice note",
    body: "One recording gives the transcript and an AAC .m4a note, up to 2:00. The attach toggle starts off and works on private repos only. R2 keeps the note for 180 days.",
    icon: "file-audio",
  },
  {
    title: "Opt in per app",
    body: "Set fields.voice to off (the default) or optional. Public repos hide the mic. The issue adds a voice note link, Voice note (1:42).",
    icon: "sliders-horizontal",
  },
] as const;

export const SELF_HOST_CHECKLIST: readonly ChecklistStep[] = [
  {
    step: "1",
    title: "Deploy the Worker",
    body: "Use Deploy to Cloudflare to copy FeedbackDuck/worker, create the SHOTS R2 bucket, and configure rate limits.",
    command: "git clone https://github.com/FeedbackDuck/worker.git",
  },
  {
    step: "2",
    title: "Create your GitHub App",
    body: "Register a private GitHub App with Issues read/write and Metadata read-only access, then install it on your repos.",
    command: "bun run setup:github-app",
  },
  {
    step: "3",
    title: "Configure apps.json",
    body: "Copy apps.example.json to apps.json, map each appId to a repository, and force-commit it inside a private fork.",
    command: "git add -f apps.json",
  },
  {
    step: "4",
    title: "Set secrets and custom domain",
    body: "Add GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY via wrangler secret put. Then set routes and MEDIA_BASE_URL.",
    command: "bunx wrangler deploy",
  },
] as const;
