export interface WorkflowStep {
  readonly tag: string;
  readonly title: string;
  readonly body: string;
  readonly command: string;
}

export interface PrivacyTile {
  readonly title: string;
  readonly body: string;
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
  readonly code: string;
}

export const MOCK_REPORT = {
  issueAuthor: "your-github-app[bot] opened #42",
  statusCode: "201 Created",
  typeLabel: "bug",
  extraLabels: ["from-app", "platform:ios"],
  title: "Filter resets after screen rotation",
  body: "When I rotate the phone on the search tab, the active filter clears.",
  diagnostics: [
    { label: "Phone system", value: "iOS 18.2" },
    { label: "App build", value: "1.4.0 (241)" },
    { label: "Language", value: "en-US" },
    { label: "Screenshot", value: "Private R2 image (180-day expiry)" },
  ],
} as const;

export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    tag: "Step 01",
    title: "Capture and preview",
    body: "Users open Send feedback from settings, the floating duck button, or device shake. On private repos they can redact regions in black and preview every field before sending.",
    command: "FeedbackDuck.present()",
  },
  {
    tag: "Step 02",
    title: "Validate at the edge",
    body: "Your Cloudflare Worker checks JSON Schema 2020-12, verifies appId in apps.json, enforces per-install and per-app rate limits, and signs a GitHub App token.",
    command: "POST /v1/feedback",
  },
  {
    tag: "Step 03",
    title: "File the issue",
    body: "The Worker creates a labeled GitHub issue in your repository and returns 201. Public repositories drop email and screenshot fields before creation.",
    command: '201 {"ok":true,"reportId":"..."}',
  },
] as const;

export const SDK_SNIPPETS: readonly SdkSnippet[] = [
  {
    title: "iOS · Swift 6",
    meta: "SwiftPM v1.0.0",
    code: `// Package URL: https://github.com/FeedbackDuck/sdk (1.0.0)
import FeedbackDuck

let endpoint = URL(
  string: "https://feedback.example.com/v1/feedback"
)!

let config = FeedbackDuckConfig(
  appId: "my-app-ios",
  appName: "My App",
  endpoint: endpoint
)
FeedbackDuck.configure(config)

ContentView().feedbackDuck()`,
  },
  {
    title: "Android · Jetpack Compose",
    meta: "Gradle includeBuild",
    code: `// settings.gradle.kts: includeBuild("feedback-duck-sdk/android")
// dependency: implementation("com.eslamx.feedbackduck:sdk:1.0.0")
val config = FeedbackDuckConfig(
  appId = "my-app-android",
  appName = "My App",
  endpoint = "https://feedback.example.com/v1/feedback",
)
FeedbackDuck.configure(context, config)

FeedbackDuckHost { AppContent() }`,
  },
] as const;

export const PRIVACY_TILES: readonly PrivacyTile[] = [
  {
    title: "Zero Worker logs",
    body: "Workers observability and Logpush stay disabled. The Worker stores no database and keeps no report text.",
  },
  {
    title: "Public repo guard",
    body: "The Worker checks the repository private flag live and drops email and screenshot fields on public repos.",
  },
  {
    title: "180-day R2 expiry",
    body: "The SDK strips EXIF metadata on-device. Private-repo JPEGs live in R2 under random hex keys and expire after 180 days.",
  },
  {
    title: "Fail-closed config",
    body: "The SDK requires an HTTPS URL with a host and no whitespace. Bad endpoints log once and disable the SDK.",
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
