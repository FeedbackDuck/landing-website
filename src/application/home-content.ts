import { SDK_TAG, SDK_VERSION } from "../infrastructure/site-links.ts";
import { COMPONENT_LABELS, type Release } from "./changelog-content.ts";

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
  readonly icon: "mic" | "file-audio" | "video" | "sliders-horizontal";
}

export interface ChecklistStep {
  readonly step: string;
  readonly title: string;
  readonly body: string;
  readonly command?: string;
}

export type FeatureIcon =
  | "camera"
  | "highlighter"
  | "mic"
  | "file-audio"
  | "vibrate"
  | "info"
  | "circle-dot"
  | "refresh-cw"
  | "route"
  | "gauge"
  | "globe"
  | "eye-off"
  | "cloud-off"
  | "timer"
  | "cloud"
  | "key-round"
  | "layers"
  | "sliders-horizontal"
  | "languages"
  | "bot"
  | "video"
  | "upload"
  | "scan-eye"
  | "ruler"
  | "database"
  | "layout-dashboard"
  | "webhook"
  | "search"
  | "send";

export interface DashboardView {
  readonly id: "inbox" | "report" | "routing";
  readonly label: string;
  readonly urlPath: string;
  readonly caption: string;
  readonly lightPath: string;
  readonly darkPath: string;
  readonly alt: string;
}

export interface DashboardHighlight {
  readonly title: string;
  readonly body: string;
  readonly icon: "search" | "layout-dashboard" | "key-round" | "lock";
}

export interface IntegrationChannel {
  readonly id: "github" | "linear" | "jira" | "gitlab" | "webhook";
  readonly name: string;
  readonly protocol: string;
  readonly body: string;
  readonly icon: "circle-dot" | "send" | "layers" | "route" | "webhook";
}

export interface Feature {
  readonly title: string;
  /** One line. Keep it exact: every claim matches the SDK, Worker, or spec source. */
  readonly body: string;
  readonly icon: FeatureIcon;
  readonly href: string;
  readonly linkLabel: string;
}

export interface FeatureGroup {
  readonly id: "capture" | "delivery" | "privacy" | "developer";
  readonly title: string;
  readonly lead: string;
  readonly features: readonly Feature[];
}

export type PlatformId = "ios" | "android" | "flutter" | "react-native";

export interface PlatformLink {
  readonly id: PlatformId;
  readonly name: string;
  readonly brand: "swift" | "android" | "flutter" | "react";
  readonly href: string;
  /** Accessible name. It starts with the visible text. */
  readonly label: string;
  readonly note?: string;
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

/** Real v6.0.0 Dashboard captures with demo data, in Light and Dark themes (src/assets/shots). */
export const DASHBOARD_VIEWS: readonly DashboardView[] = [
  {
    id: "inbox",
    label: "Reports",
    urlPath: "feedback.example.com/reports",
    caption:
      "See every report from every app in one list. Search with filters such as is:open type:bug, and save a search as a view.",
    lightPath: "src/assets/shots/dashboard-inbox-light.png",
    darkPath: "src/assets/shots/dashboard-inbox-dark.png",
    alt: "Feedback Duck Dashboard report list with products and apps in the sidebar, a search field, and the GitHub issue or approval state of each report",
  },
  {
    id: "report",
    label: "Report page",
    urlPath: "feedback.example.com/reports/11",
    caption:
      "Read the message, open the screenshot, and see which rule sent the report. Link similar reports to one original.",
    lightPath: "src/assets/shots/dashboard-report-light.png",
    darkPath: "src/assets/shots/dashboard-report-dark.png",
    alt: "Feedback Duck Dashboard report page with a message, a marked screenshot, the send history, device details, and similar reports",
  },
  {
    id: "routing",
    label: "Routing rules",
    urlPath: "feedback.example.com/apps/trailmap-ios/routing",
    caption:
      "Rules run from top to bottom and the first match decides. Share a rule with every app of a product, and see how many recent reports it matches.",
    lightPath: "src/assets/shots/dashboard-routing-light.png",
    darkPath: "src/assets/shots/dashboard-routing-dark.png",
    alt: "Feedback Duck Dashboard routing rules that mark empty reports as spam, send bugs to GitHub, and hold ideas for approval",
  },
] as const;

export const DASHBOARD_HIGHLIGHTS: readonly DashboardHighlight[] = [
  {
    title: "Products and saved views",
    body: "Group the iOS and Android apps of one product. Search the text of every report, filter it, and save the search as a view.",
    icon: "search",
  },
  {
    title: "Routing and approval",
    body: "Send, hold for approval, keep in the inbox, or mark as spam. Approve held reports one by one or many at a time.",
    icon: "layout-dashboard",
  },
  {
    title: "AES-256-GCM token vault",
    body: "Encrypt channel secrets inside D1 with WebCrypto under your ENCRYPTION_KEY. Plaintext tokens never return to the browser.",
    icon: "key-round",
  },
  {
    title: "Dual auth, zero Worker UI CPU",
    body: "Sign in with an admin password cookie or Cloudflare Access JWT. Workers Static Assets serve the SPA at zero Worker CPU.",
    icon: "lock",
  },
] as const;

export const INTEGRATION_CHANNELS: readonly IntegrationChannel[] = [
  {
    id: "github",
    name: "GitHub Issues",
    protocol: "App or PAT",
    body: "Files labeled issues in private or public repos. Live visibility checks drop email and media on public repos.",
    icon: "circle-dot",
  },
  {
    id: "linear",
    name: "Linear",
    protocol: "GraphQL API",
    body: "Creates Linear issues in any team with optional labels, priority, device context, and direct R2 media links.",
    icon: "send",
  },
  {
    id: "jira",
    name: "Jira Cloud",
    protocol: "REST v3 + ADF",
    body: "Builds valid Atlassian Document Format descriptions with diagnostics tables, issue types, and project labels.",
    icon: "layers",
  },
  {
    id: "gitlab",
    name: "GitLab Issues",
    protocol: "GitLab API v4",
    body: "Posts issues with scoped labels to gitlab.com or your own SSRF-checked self-hosted GitLab instance.",
    icon: "route",
  },
  {
    id: "webhook",
    name: "HMAC Webhooks",
    protocol: "HMAC-SHA256",
    body: "Sends SSRF-checked HTTPS POSTs signed with X-Feedback-Duck-Signature-256 to Slack, Discord, or custom relays.",
    icon: "webhook",
  },
] as const;

/** Docs routes the home page links to. The docs pages own these paths and anchors. */
export const HOME_DOCS = {
  overview: "/docs/",
  ios: "/docs/ios/",
  android: "/docs/android/",
  flutter: "/docs/flutter/",
  reactNative: "/docs/react-native/",
  selfHost: "/docs#self-host",
  dashboard: "/docs#dashboard",
  channels: "/docs#channels",
  githubApp: "/docs#github-app",
  appsJson: "/docs#apps-json",
  publicRepo: "/docs#public-repo",
  voice: "/docs#voice-input",
  video: "/docs#screen-video",
  migrate: "/docs#migrate",
  changelog: "/changelog/",
  overlay: "/docs#overlay",
  contract: "/docs#contract",
  agent: "/docs#agent",
  privacy: "/privacy/",
} as const;

/** Platform marks in the hero. Each one links to its docs page. */
export const PLATFORM_LINKS: readonly PlatformLink[] = [
  { id: "ios", name: "iOS", brand: "swift", href: HOME_DOCS.ios, label: "iOS SDK docs" },
  {
    id: "android",
    name: "Android",
    brand: "android",
    href: HOME_DOCS.android,
    label: "Android SDK docs",
  },
  {
    id: "flutter",
    name: "Flutter",
    brand: "flutter",
    href: HOME_DOCS.flutter,
    label: "Flutter SDK docs",
  },
  {
    id: "react-native",
    name: "React Native",
    brand: "react",
    href: HOME_DOCS.reactNative,
    label: "React Native SDK docs, includes Expo",
    note: "incl. Expo",
  },
] as const;

export interface HeroFact {
  readonly icon: "cloud" | "database" | "route";
  readonly text: string;
}

/** Hero copy. The callout reads the newest entry of changelog-content.ts. */
export const HERO = {
  title: "In-app bug reports, triaged in your own inbox.",
  lead: "Open-source SDKs for iOS, Android, Flutter, and React Native. Users shake the phone, mark up the screen, talk, or record a short clip. One self-hosted Cloudflare Worker stores reports in D1 with a built-in Dashboard and fans out to GitHub, Linear, Jira, GitLab, or webhooks.",
  primary: "Get started",
  secondary: "View on GitHub",
  agentLabel: "Use a coding agent? Install the skill:",
  agentCommand: "npx skills add FeedbackDuck/sdk",
  agentMore: "Or paste the one-line prompt",
  issueUrl: "github.com/FeedbackDuck/demo/issues/2",
  facts: [
    { icon: "cloud", text: "Your Cloudflare account" },
    { icon: "database", text: "D1 inbox + Dashboard" },
    { icon: "route", text: "5 delivery channels" },
  ] as readonly HeroFact[],
  releaseLabel: (release: Pick<Release, "component" | "version">) =>
    `${COMPONENT_LABELS[release.component]} ${release.version}`,
} as const;

/** Hero flow copy: phone, then the Worker + D1, then your channels. */
export const HERO_FLOW = {
  label:
    "How a report travels: the app puts files in your R2 bucket, then your Worker stores it in D1 and fans out to your channels",
  phone: { title: "Your app", note: "Feedback Duck SDK" },
  worker: {
    title: "Your Worker",
    note: "D1 inbox + fan-out",
    body: "Checks the report, saves it in D1, and fans out to GitHub, Linear, Jira, GitLab, or webhooks.",
  },
  issue: { title: "Your issue tracker", note: "GitHub, Linear, Jira, GitLab" },
  r2: { title: "Your R2 bucket", request: "PUT signed URL", status: "90 days" },
  postLabel: "POST /v2/feedback",
  postStatus: "201",
  issueLabel: "fans out",
} as const;

/**
 * Every shipped feature, in four groups. Sources:
 * SDK README.md, CHANGELOG.md, and docs/API.md; Worker README.md; and the product spec.
 */
export const FEATURE_GROUPS: readonly FeatureGroup[] = [
  {
    id: "capture",
    title: "Capture",
    lead: "What the user can send from inside your app.",
    features: [
      {
        title: "Screenshot of the screen",
        body: "The SDK captures the screen before the form opens. The floating button never shows in the image.",
        icon: "camera",
        href: HOME_DOCS.ios,
        linkLabel: "Screenshot docs",
      },
      {
        title: "Markup on the phone",
        body: "Pen, box, and hide tools. Marks burn into the image before send.",
        icon: "highlighter",
        href: HOME_DOCS.ios,
        linkLabel: "Markup docs",
      },
      {
        title: "Voice input",
        body: "Tap the mic and talk for up to 2:00. Live text comes from on-device speech recognition.",
        icon: "mic",
        href: HOME_DOCS.voice,
        linkLabel: "Voice input docs",
      },
      {
        title: "Optional voice note",
        body: "The same recording as an AAC .m4a file. The attach toggle starts off. Private repos only.",
        icon: "file-audio",
        href: HOME_DOCS.voice,
        linkLabel: "Voice note docs",
      },
      {
        title: "Screen video",
        body: "Record up to 30 s of the app screen as H.264 video, with opt-in mic audio. Private repos only.",
        icon: "video",
        href: HOME_DOCS.video,
        linkLabel: "Screen video docs",
      },
      {
        title: "Shake, button, or your own trigger",
        body: "Shake the phone, tap the floating duck, or call present() from a Settings row.",
        icon: "vibrate",
        href: HOME_DOCS.overlay,
        linkLabel: "Trigger docs",
      },
      {
        title: "Device and app context",
        body: "Every issue has a table with platform, OS, app version, build, and language. No device ID.",
        icon: "info",
        href: HOME_DOCS.contract,
        linkLabel: "Contract docs",
      },
      {
        title: "Preview before send",
        body: "Users see every field, the marked screenshot, and each clip before they tap Send.",
        icon: "scan-eye",
        href: HOME_DOCS.ios,
        linkLabel: "Form docs",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    lead: "How a report lands in your inbox and channels.",
    features: [
      {
        title: "Built-in triage Dashboard",
        body: "Search reports with D1 FTS5, inspect media, add internal notes, and export CSV or JSON on the same Worker.",
        icon: "layout-dashboard",
        href: HOME_DOCS.dashboard,
        linkLabel: "Dashboard docs",
      },
      {
        title: "Multi-channel fan-out",
        body: "Deliver every report to GitHub, Linear, Jira Cloud, GitLab, or HMAC webhooks with outbox retry.",
        icon: "send",
        href: HOME_DOCS.channels,
        linkLabel: "Channels docs",
      },
      {
        title: "Direct uploads to R2",
        body: "Media goes straight to R2 with write-once signed URLs. The Worker never reads the bytes.",
        icon: "upload",
        href: HOME_DOCS.contract,
        linkLabel: "Upload flow docs",
      },
      {
        title: "Offline draft and retry",
        body: "No network? The SDK saves a draft, retries at the next launch, and offers Send now.",
        icon: "refresh-cw",
        href: HOME_DOCS.ios,
        linkLabel: "Draft docs",
      },
      {
        title: "Many apps, one Worker",
        body: "Manage apps, CORS origins, kill switches, and channel routing rules directly in the Dashboard.",
        icon: "route",
        href: HOME_DOCS.dashboard,
        linkLabel: "App routing docs",
      },
      {
        title: "Rate limits",
        body: "Per-install, per-app, and Dashboard login rate limits return 429 with Retry-After.",
        icon: "gauge",
        href: HOME_DOCS.contract,
        linkLabel: "API contract",
      },
      {
        title: "Length from the file",
        body: "The report shows voice note and video length read from the file header, never trusted from the client.",
        icon: "ruler",
        href: HOME_DOCS.contract,
        linkLabel: "Media checks",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    lead: "What stays on the phone and what stays in your account.",
    features: [
      {
        title: "Public-repo mode",
        body: "The Worker checks GitHub repo visibility live and drops email and media on public GitHub output.",
        icon: "globe",
        href: HOME_DOCS.publicRepo,
        linkLabel: "Public repo docs",
      },
      {
        title: "Hide private parts",
        body: "Black hide bars burn into the image on the phone. The SDK strips EXIF and GPS data.",
        icon: "eye-off",
        href: HOME_DOCS.ios,
        linkLabel: "Markup docs",
      },
      {
        title: "Zero logs, your own D1",
        body: "Worker logs stay off. Reports live only in your Cloudflare D1 database, with optional auto-purge.",
        icon: "database",
        href: HOME_DOCS.privacy,
        linkLabel: "Privacy page",
      },
      {
        title: "90-day media expiry",
        body: "Private-repo screenshots, voice notes, and videos sit in R2 under random keys. They expire after 90 days.",
        icon: "timer",
        href: HOME_DOCS.privacy,
        linkLabel: "Privacy page",
      },
    ],
  },
  {
    id: "developer",
    title: "Developer",
    lead: "What you set up and what you control.",
    features: [
      {
        title: "Self-host one Worker",
        body: "Deploy API, Dashboard SPA, D1, and R2 to your Cloudflare account. No SaaS and no account with us.",
        icon: "cloud",
        href: HOME_DOCS.selfHost,
        linkLabel: "Self-host docs",
      },
      {
        title: "Encrypted vault and dual auth",
        body: "Encrypt channel secrets with AES-256-GCM. Protect the Dashboard with a password cookie or Cloudflare Access.",
        icon: "key-round",
        href: HOME_DOCS.dashboard,
        linkLabel: "Auth and vault docs",
      },
      {
        title: "iOS, Android, Flutter, React Native",
        body: "Native SwiftUI and Compose screens. The Flutter and Expo wrappers open the same UI.",
        icon: "layers",
        href: HOME_DOCS.ios,
        linkLabel: "SDK docs",
      },
      {
        title: "Configurable form",
        body: "Set each field to off, optional, or required. Rename types, change sounds, and set the theme.",
        icon: "sliders-horizontal",
        href: HOME_DOCS.ios,
        linkLabel: "Config docs",
      },
      {
        title: "Your strings and languages",
        body: "Override any SDK string, or use your own localized resources. The issue records the language.",
        icon: "languages",
        href: HOME_DOCS.ios,
        linkLabel: "Strings docs",
      },
      {
        title: "Agent skill install",
        body: "Paste one line into your coding agent. It reads the skill, shows a plan, and waits for your yes.",
        icon: "bot",
        href: HOME_DOCS.agent,
        linkLabel: "Agent install docs",
      },
    ],
  },
] as const;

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
    body: "Users pick a type, write or dictate the report, and paint black boxes over private areas. They can also record a 30 s screen video. Each field is off, optional, or required.",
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
    body: "The preview shows every field and the marked-up screenshot before send. Files go straight to R2 through signed URLs. Public repositories show a warning and hide email and media.",
    command: "POST /v2/uploads",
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
    body: "Your Worker checks the report and each uploaded file, files a labeled issue in your repository, and returns 201. Public repositories drop the email and every media file.",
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

/**
 * Install snippets for the docs page and the agent files.
 * The home page shows no code. Do not render these on `/`.
 */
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
    voice: .off,
    video: .off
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
    video = FeedbackDuckVideoMode.Off,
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
    body: "Workers observability and Logpush stay disabled. Reports live only in your own Cloudflare D1 database, with optional auto-purge.",
    icon: "cloud-off",
  },
  {
    title: "Public repo guard",
    body: "The Worker checks the GitHub repository private flag live. It drops the email, screenshots, voice notes, and videos on public GitHub issues.",
    icon: "shield-check",
  },
  {
    title: "90-day R2 expiry",
    body: "The SDK strips EXIF metadata on-device. Private-repo screenshots, voice notes, and videos live in R2 under random hex keys and expire after 90 days.",
    icon: "timer",
  },
  {
    title: "Encrypted credentials",
    body: "Channel API keys encrypt with AES-256-GCM inside D1. Bad SDK endpoints fail closed and never send unencrypted data.",
    icon: "lock",
  },
] as const;

/** "Talk, type, or record" section. Voice and video are both opt-in per app. */
export const VOICE_FEATURES: readonly VoiceFeature[] = [
  {
    title: "Live text, on the device",
    body: "The user taps the mic and talks. The message field fills as they speak. iOS 26+ uses SpeechAnalyzer and Android 13+ the on-device SpeechRecognizer. No cloud speech API.",
    icon: "mic",
  },
  {
    title: "Optional voice note",
    body: "One recording gives the transcript and an AAC .m4a note, up to 2:00. The attach toggle starts off and works on private repos only. R2 keeps the note for 90 days.",
    icon: "file-audio",
  },
  {
    title: "30-second screen video",
    body: "Tap Record screen or long-press the duck. A stop pill shows the timer. The clip is H.264 (muted by default, or with opt-in mic voice via fields.videoAudio), up to 30 s, and R2 keeps it for 90 days.",
    icon: "video",
  },
  {
    title: "Opt in per app",
    body: "Set fields.voice and fields.video to off (the default) or optional. Public repos hide the mic and Record screen. The issue adds a link such as Voice note (1:42).",
    icon: "sliders-horizontal",
  },
] as const;

export const SELF_HOST_CHECKLIST: readonly ChecklistStep[] = [
  {
    step: "1",
    title: "Clone and provision D1 + R2",
    body: "Clone FeedbackDuck/worker or use Deploy to Cloudflare. Create the D1 database and SHOTS R2 bucket in your Cloudflare account.",
    command: "bunx wrangler d1 create feedback-duck",
  },
  {
    step: "2",
    title: "Apply the D1 schema",
    body: "Run the migration to create reports, FTS5 full-text search, internal notes, encrypted connections, and channel outbox tables.",
    command: "bun run db:migrate:remote",
  },
  {
    step: "3",
    title: "Set vault and Dashboard secrets",
    body: "Put ENCRYPTION_KEY, DASHBOARD_PASSWORD (or Cloudflare Access), and your R2 API token with wrangler secret put.",
    command: "bunx wrangler secret put ENCRYPTION_KEY",
  },
  {
    step: "4",
    title: "Deploy and attach channels",
    body: "Deploy the Worker and Dashboard SPA, sign in at your domain, add apps, and connect GitHub, Linear, Jira, GitLab, or webhooks.",
    command: "bunx wrangler deploy",
  },
] as const;
