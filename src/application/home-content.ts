import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";

export interface WorkflowStep {
  readonly tag: string;
  readonly title: string;
  readonly body: string;
  readonly command: string;
  readonly icon: "smartphone" | "square-pen" | "scan-eye" | "circle-dot";
  readonly image: string;
  readonly imageAlt: string;
}

export interface PrivacyTile {
  readonly title: string;
  readonly body: string;
  readonly icon: "cloud-off" | "shield-check" | "timer" | "lock";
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

/** Hero shots: real iOS Simulator and GitHub issue captures in src/assets/shots. */
export const HERO_SHOTS = {
  form: {
    path: "src/assets/shots/hero-form.png",
    alt: "Feedback Duck send feedback form on an iPhone",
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
    image: "src/assets/shots/how-1.png",
    imageAlt: "iPhone screen with the Feedback Duck floating button",
  },
  {
    tag: "Step 02",
    title: "Write and markup",
    body: "Users pick a type, write the report, and paint black boxes over private areas. Each field is off, optional, or required.",
    command: "FeedbackDuckConfig(appId: ...)",
    icon: "square-pen",
    image: "src/assets/shots/how-2.png",
    imageAlt: "Mark up screen with a hidden area and a red box on the screenshot",
  },
  {
    tag: "Step 03",
    title: "Preview",
    body: "The preview shows every field before send. Public repositories show the warning banner and hide email and screenshot.",
    command: "POST /v1/feedback",
    icon: "scan-eye",
    image: "src/assets/shots/how-3.png",
    imageAlt: "Feedback preview with the public GitHub warning and the own-account link",
  },
  {
    tag: "Step 04",
    title: "GitHub issue",
    body: "Your Worker validates the report, files a labeled issue in your repository, and returns 201. Public repositories drop email and screenshot.",
    command: '201 {"ok":true,"reportId":"..."}',
    icon: "circle-dot",
    image: "src/assets/shots/how-4.png",
    imageAlt: "GitHub issue created from the report",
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
  endpoint: URL(string: "https://feedback.example.com/v1/feedback")!,
  publicRepo: FeedbackDuckPublicRepo(slug: "my-org/my-app"),
  fields: FeedbackDuckFields(
    title: .required,
    email: .off,
    screenshot: .off,
    markup: false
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
  endpoint = "https://feedback.example.com/v1/feedback",
  publicRepo = FeedbackDuckPublicRepo("my-org/my-app"),
  fields = FeedbackDuckFields(
    title = FeedbackDuckFieldMode.Required,
    email = FeedbackDuckFieldMode.Off,
    screenshot = FeedbackDuckFieldMode.Off,
    markup = false,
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
    body: "The Worker checks the repository private flag live and drops email and screenshot fields on public repos.",
    icon: "shield-check",
  },
  {
    title: "180-day R2 expiry",
    body: "The SDK strips EXIF metadata on-device. Private-repo JPEGs live in R2 under random hex keys and expire after 180 days.",
    icon: "timer",
  },
  {
    title: "Fail-closed config",
    body: "The SDK requires an HTTPS URL with a host and no whitespace. Bad endpoints log once and disable the SDK.",
    icon: "lock",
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
    body: "Add GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY via wrangler secret put, then set routes and SCREENSHOT_BASE_URL.",
    command: "bunx wrangler deploy",
  },
] as const;
