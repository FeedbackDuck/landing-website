// Release history for the /changelog/ page, /changelog.md, and the Atom feed /changelog.xml.
// Sources: CHANGELOG.md in FeedbackDuck/sdk and FeedbackDuck/worker, and their GitHub releases.
// Add the newest release at the top of RELEASES. Dates are the CHANGELOG.md dates.
import { REPO_LINKS, SDK_VERSION, WORKER_VERSION } from "../infrastructure/site-links.ts";

export type Component = "sdk" | "worker";

export interface Release {
  readonly component: Component;
  readonly version: string;
  /** ISO date, YYYY-MM-DD. */
  readonly date: string;
  readonly title: string;
  readonly summary: string;
  /** True when apps or Worker operators must change something to upgrade. */
  readonly breaking: boolean;
  readonly highlights: readonly string[];
  /** One upgrade note, shown under the highlights. */
  readonly upgrade?: string;
}

export const COMPONENT_LABELS: Readonly<Record<Component, string>> = {
  sdk: "SDK",
  worker: "Worker",
};

export const COMPONENT_REPOS: Readonly<Record<Component, string>> = {
  sdk: REPO_LINKS.sdk,
  worker: REPO_LINKS.worker,
};

export const RELEASES: readonly Release[] = [
  {
    component: "worker",
    version: "6.1.0",
    date: "2026-12-26",
    title: "React and shadcn-admin Dashboard",
    summary:
      "The Dashboard moved to React 19, TanStack Router and Query, shadcn/ui, and Tailwind v4. Every screen stays, and English and Arabic now work in both text directions.",
    breaking: false,
    highlights: [
      "New Dashboard shell: React 19, TanStack Router and Query, TanStack Table, shadcn/ui, Tailwind v4, and Vite. The approved console colors stay in Light and Dark themes.",
      "English and Arabic UI text with right-to-left layout. The theme drawer switches the language and the text direction.",
      "Self-hosted Inter and Manrope fonts, a strict Content Security Policy, and security headers on the private Dashboard shell.",
      "Cookie-authenticated API changes from another site return 403 cross_origin_forbidden. The Worker API, D1 schema, auth modes, and SDK 3.x contract do not change.",
      "The Worker repository installs Dashboard packages through a root Bun workspace. Vite builds the Dashboard into dist/dashboard.",
    ],
    upgrade:
      "No D1 migration and no SDK change. Run bun install at the Worker repository root before you build or deploy.",
  },
  {
    component: "worker",
    version: "6.0.0",
    date: "2026-12-23",
    title: "New Dashboard, products, and routing rules",
    summary:
      "The Dashboard has a new GitHub-like layout. Group your apps by product, decide with rules where each report goes, and keep reports in step with their GitHub issues.",
    breaking: true,
    highlights: [
      "New Dashboard: a sidebar with products and apps, a report list, and one page for each report. Every page and search has its own address, and you can save a search as a view.",
      "Routing rules: send a report, hold it for approval, keep it in the inbox, or mark it as spam. The first rule that matches decides, and each rule shows how many recent reports it matches.",
      "Deliveries page: see every send in one list and retry failed sends together. Due retries no longer need a Cron Trigger.",
      "Linked duplicates: the report page shows similar reports. A link closes the repeat and adds a comment to the GitHub issue of the original.",
      "Optional GitHub close sync: a signed webhook closes or reopens the report when its GitHub issue changes.",
    ],
    upgrade:
      "Save a D1 Time Travel bookmark, run bun run db:migrate:remote, and then deploy. SDK 3.x apps need no change. DELETE /api/apps/:id now asks you to confirm when the app has reports.",
  },
  {
    component: "sdk",
    version: "3.3.2",
    date: "2026-12-22",
    title: "Very short Android videos need a few words",
    summary:
      "On Android, a screen video shorter than 5 seconds needs a message or a voice note. This stops empty reports from Google Play test robots and from accidental taps.",
    breaking: false,
    highlights: [
      "A screen video of 5 seconds or more can still go alone. The form shows why Preview is off. New string key: feedback.form.video.notice.needs_text (FeedbackDuck/sdk#43).",
      "On Android, the floating bubble follows the finger in right-to-left languages such as Arabic (FeedbackDuck/sdk#41).",
      "On Android, the form shows the notice for a recording that is too short or that failed, also when no clip exists (FeedbackDuck/sdk#20).",
      "On iOS, a new recording no longer deletes a temporary clip that is younger than 60 seconds (FeedbackDuck/sdk#30).",
      "Flutter and React Native / Expo wrappers ship the 3.3.2 sources.",
    ],
  },
  {
    component: "worker",
    version: "5.0.0",
    date: "2026-12-14",
    title: "Built-in Dashboard SPA, D1 inbox, and multi-channel integrations",
    summary:
      "One Cloudflare Worker now hosts both the ingest API and a Preact triage Dashboard backed by D1, with one-way fan-out to GitHub, Linear, Jira Cloud, GitLab, and HMAC webhooks.",
    breaking: true,
    highlights: [
      "Built-in Preact + Vite + Tailwind v4 Dashboard SPA served from Workers Static Assets (zero Worker CPU for UI navigation and assets), with SQLite FTS5 search, triage statuses, bulk actions, internal notes, CSV/JSON export, and inline media players with 90-day expiry fallback.",
      "Cloudflare D1 storage (migrations/0001_init.sql) with AES-256-GCM encrypted reusable Connections under ENCRYPTION_KEY and per-app Channel routing.",
      "Dual-mode Dashboard auth: Cloudflare Access RS256 JWKS verification, DASHBOARD_PASSWORD signed HttpOnly cookie with RL_AUTH rate limiting, and one-time browser /setup locking permanently to 404.",
      "Wave 1 channel adapters with D1 Delivery Outbox, ctx.waitUntil() fan-out, and 5-minute Cron exponential-backoff retries: GitHub Issues, Linear GraphQL, Jira Cloud REST v3 (ADF), GitLab REST v4 (cloud and self-hosted), and SSRF-checked HMAC Generic Webhook.",
      "100% wire-compatible with SDK 3.x (POST /v2/uploads and POST /v2/feedback). Public-repo PII and media stripping stays isolated to outbound public GitHub issues.",
    ],
    upgrade:
      "Create a D1 database, run bun run db:migrate:remote and bun run migrate:apps-json, set ENCRYPTION_KEY plus DASHBOARD_PASSWORD or Cloudflare Access, and deploy. Stateless GitHub-only setups can stay on 4.0.2.",
  },
  {
    component: "sdk",
    version: "3.3.1",
    date: "2026-12-14",
    title: "No empty reports from Google Play test robots",
    summary:
      "On Android, Google Play pre-launch report robots can no longer open the form or send reports. Real devices are not affected.",
    breaking: false,
    highlights: [
      "On a Firebase Test Lab device (Settings.System firebase.test.lab is true), the bubble and shake stay off, setBubbleEnabled and setShakeEnabled cannot turn them on, present() does nothing, and bubble screen recording never starts (FeedbackDuck/sdk#31).",
      "Before, the pre-launch robot long-pressed the bubble on each new Play upload and sent a 2-second video-only report.",
      "Flutter and React Native / Expo wrappers ship the 3.3.1 Android sources and align their native package versions to 3.3.1.",
    ],
  },
  {
    component: "sdk",
    version: "3.3.0",
    date: "2026-12-10",
    title: "Opt-in microphone audio in screen video",
    summary:
      "Hosts can record microphone narration inside screen video clips on private repos. Muted video stays the default and needs zero microphone permissions.",
    breaking: false,
    highlights: [
      "Opt-in microphone audio inside screen video with fields.videoAudio (default false). Activates only when fields.video is optional on a private repo. Public repos force fields.videoAudio off (FeedbackDuck/sdk#25).",
      "Muted hosts need zero microphone permissions and zero Audio Data store labels. Missing permissions or denied consent fall back cleanly to muted video.",
      "The stop pill shows a live microphone indicator while recording, and the preview notes when a clip carries audio. Size-guard re-encode and 20 s trim preserve the audio track on iOS and Android.",
      "The Android stop pill now renders a stop icon button matching iOS instead of the text Stop.",
      "iOS fix: long-pressing the floating bubble with feedbackDuck() now starts screen video when fields.video is optional (FeedbackDuck/sdk#23).",
      "Flutter and React Native / Expo wrappers add fields.videoAudio and Expo plugin videoAudio: true, and ship the 3.3.0 native sources.",
    ],
  },
  {
    component: "sdk",
    version: "3.2.2",
    date: "2026-12-09",
    title: "Android screen recording stop pill crash fix",
    summary:
      "Android screen recording no longer crashes when the stop pill opens. iOS is unaffected.",
    breaking: false,
    highlights: [
      "The Android stop pill now puts ViewTreeLifecycleOwner and ViewTreeSavedStateRegistryOwner on the popup root view before Compose builds its recomposer (FeedbackDuck/sdk#19).",
      "Dismiss removes the owners that the stop pill installed.",
      "Flutter and React Native wrappers ship the fixed Android sources.",
    ],
  },
  {
    component: "sdk",
    version: "3.2.1",
    date: "2026-12-09",
    title: "iOS screen recording crash fix",
    summary:
      "iOS screen recording no longer crashes after the user allows the ReplayKit alert. Android is unaffected.",
    breaking: false,
    highlights: [
      "The ReplayKit sample handler, the start and stop completions, and the KVO handlers are now nonisolated @Sendable closures. This fixes the Swift 6 runtime isolation trap in FeedbackDuck/sdk#14.",
      "The start() continuation always resumes if the recorder deallocates before it starts.",
      "Flutter and React Native wrappers ship the fixed iOS sources.",
    ],
  },
  {
    component: "sdk",
    version: "3.2.0",
    date: "2026-12-08",
    title: "Screen video and direct R2 uploads",
    summary:
      "Users can record the app screen. Media goes straight to R2 through signed URLs, so the Worker reads no media bytes.",
    breaking: true,
    highlights: [
      "Opt-in screen video with fields.video. Up to 30 s of H.264 with no audio track, from Record screen or a long-press on the bubble. Private repos only.",
      "Media uploads through POST /v2/uploads and one PUT per file to R2. A report without media is plain JSON.",
      "Media retention is 90 days for screenshots, voice notes, and videos.",
      "New mediaUnavailable result when the Worker has no R2 token. The draft stays on the device.",
      "Android screenshots now include SurfaceView content, such as Flutter views, maps, and video players.",
      "The iOS bubble follows the finger 1:1 while dragging and moves the right way in right-to-left layouts.",
    ],
    upgrade: "Needs Worker 4.0.0 or later with the R2 API token. Upgrade the Worker first.",
  },
  {
    component: "worker",
    version: "4.0.2",
    date: "2026-12-08",
    title: "Shared GitHub token cache",
    summary:
      "The GitHub installation token is shared across isolates, so most requests skip the key import and two GitHub calls.",
    breaking: false,
    highlights: [
      "The token is shared in each data center through the Cache API and encrypted with AES-GCM.",
      "In live runs, a report with three media files used 6 to 12 ms of CPU. Upload requests used 2 to 7 ms.",
      "No API change. The cache needs a custom domain and does nothing on workers.dev.",
    ],
  },
  {
    component: "worker",
    version: "4.0.1",
    date: "2026-12-08",
    title: "Fewer R2 calls per media check",
    summary: "One ranged read of the first 64 KiB replaces head() in each media check.",
    breaking: false,
    highlights: [
      "Each media check needs 1 to 3 R2 calls, down from about 5.",
      "Same checks and same errors. No API change.",
    ],
  },
  {
    component: "worker",
    version: "4.0.0",
    date: "2026-12-08",
    title: "Direct uploads to R2",
    summary:
      "POST /v2/uploads returns write-once signed PUT URLs. The JSON report names the uploaded files by ID.",
    breaking: true,
    highlights: [
      "New POST /v2/uploads for screenshot, audio, and video. Each URL lives for 15 minutes and accepts one PUT.",
      "POST /v2/feedback accepts application/json with media IDs. The Worker checks each object with small range reads.",
      "A report with all three media files used 10 to 21 ms of CPU, down from 35 ms on the multipart form.",
      "New settings R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY, and the RL_UPLOAD rate limit.",
      "The multipart form stays for SDK 3.0 and 3.1, without the video part.",
    ],
    upgrade:
      "Create an R2 API token and set the four R2 values. Without them, /v2/uploads returns 503 uploads_not_configured.",
  },
  {
    component: "worker",
    version: "3.1.0",
    date: "2026-12-07",
    title: "Screen video part and 90-day retention",
    summary: "An optional video part, and one 90-day retention for every media type.",
    breaking: false,
    highlights: [
      "Optional video/mp4 part, checked for an avc1 track and a 1 to 32 s duration.",
      "GET and HEAD /v2/v/<id>.mp4 serve videos with byte-range support.",
      "The issue line takes the video length from the file, never from the client.",
      "Media retention drops from 180 to 90 days. The R2 lifecycle rules must cover shots/, voice/, and video/.",
    ],
  },
  {
    component: "sdk",
    version: "3.1.0",
    date: "2026-12-07",
    title: "Flutter, React Native, and a host-less overlay",
    summary:
      "Two wrappers that open the same native form, and an overlay API for hosts without SwiftUI or Compose.",
    breaking: false,
    highlights: [
      "Flutter plugin feedback_duck, installed from Git with path: flutter.",
      "React Native and Expo module @feedback-duck/react-native, installed from the release tarball.",
      "attachOverlay and detachOverlay for UIKit, Android Views, Flutter, and React Native hosts.",
      "Device smoke tests for both wrappers on an Android emulator and an iOS simulator in CI.",
    ],
  },
  {
    component: "sdk",
    version: "3.0.0",
    date: "2026-12-06",
    title: "Voice input and voice notes",
    summary: "Users can talk instead of typing. Reports move to the v2 contract.",
    breaking: true,
    highlights: [
      "Tap the mic for live on-device text: SpeechAnalyzer on iOS 26+, SpeechRecognizer on Android 13+.",
      "Optional AAC voice note up to 2:00. The attach toggle starts off. Private repos only.",
      "The endpoint is now the base Worker URL. Reports use POST /v2/feedback.",
      "Drafts use schema version 3 and still read older drafts.",
    ],
    upgrade: "Pass the base Worker URL and deploy Worker 3.0.0 or later.",
  },
  {
    component: "worker",
    version: "3.0.0",
    date: "2026-12-06",
    title: "Contract v2 and voice notes",
    summary: "POST /v2/feedback with multipart/form-data and an optional voice note part.",
    breaking: true,
    highlights: [
      "Optional audio part for an AAC voice note, served from /v2/a/<id>.m4a with range support.",
      "The screenshot part carries raw JPEG bytes. Base64 in the report is gone.",
      "SCREENSHOT_BASE_URL is renamed to MEDIA_BASE_URL, with no alias.",
      "POST /v1/feedback and /v1/s/ are removed.",
    ],
  },
  {
    component: "sdk",
    version: "2.1.0",
    date: "2026-12-06",
    title: "Keyboard-safe form",
    summary: "The keyboard never covers a field or the screenshot row.",
    breaking: false,
    highlights: [
      "The Preview button and the footer sit at the end of the scroll content on iOS and Android.",
      "New previewPlacement option: inline (default) or topBar.",
    ],
  },
  {
    component: "sdk",
    version: "2.0.0",
    date: "2026-12-05",
    title: "Customization and public repositories",
    summary: "Grouped config options, quack sounds, and a safe mode for public repositories.",
    breaking: true,
    highlights: [
      "Grouped config: fields, types, sounds, strings, and theme.",
      "publicRepo shows a public warning and a prefilled GitHub issue link.",
      "Two CC0 quack sounds that obey the silent switch and never change the host audio session.",
      "View on GitHub on the thanks page when the Worker returns an issueUrl.",
    ],
  },
  {
    component: "sdk",
    version: "1.0.0",
    date: "2026-12-05",
    title: "First public release",
    summary: "The iOS and Android SDK, open source on GitHub.",
    breaking: false,
    highlights: [
      "Native form with type picker, message, optional email, and preview.",
      "Optional screenshot with pen, box, and hide markup.",
      "Offline drafts, shake to report, and a floating bubble.",
    ],
  },
  {
    component: "worker",
    version: "1.0.0",
    date: "2026-12-05",
    title: "First public release",
    summary: "The stateless Cloudflare Worker, open source on GitHub.",
    breaking: false,
    highlights: [
      "JSON POST /v1/feedback with an optional screenshot.",
      "Issues through your own GitHub App, with labels for type and platform.",
      "Per-install and per-app rate limits, and no logs.",
    ],
  },
] as const;

export interface CompatRow {
  readonly sdk: string;
  readonly worker: string;
  readonly transport: string;
  readonly status: string;
}

export const COMPATIBILITY: readonly CompatRow[] = [
  {
    sdk: "3.2.x and 3.3.x",
    worker: "4.0.0 or later",
    transport: "POST /v2/uploads, R2 PUT, JSON report",
    status: "Current",
  },
  {
    sdk: "3.0.x and 3.1.x",
    worker: "3.0.0 or later",
    transport: "Multipart POST /v2/feedback",
    status: "Supported",
  },
  {
    sdk: "1.x and 2.x",
    worker: "1.0.0 only",
    transport: "JSON POST /v1/feedback",
    status: "Removed in Worker 3.0.0",
  },
] as const;

/** Anchor ID of one release, for example "sdk-3-2-0". */
export function releaseId(release: Pick<Release, "component" | "version">): string {
  return `${release.component}-${release.version.replaceAll(".", "-")}`;
}

export function releaseTag(release: Pick<Release, "version">): string {
  return `v${release.version}`;
}

export function releaseUrl(release: Pick<Release, "component" | "version">): string {
  return `${COMPONENT_REPOS[release.component]}/releases/tag/${releaseTag(release)}`;
}

/** The release before this one of the same component, or undefined for the first. */
export function previousRelease(release: Release): Release | undefined {
  const same = RELEASES.filter((entry) => entry.component === release.component);
  const index = same.indexOf(release);
  return index >= 0 ? same[index + 1] : undefined;
}

export function compareUrl(release: Release): string | undefined {
  const previous = previousRelease(release);
  if (!previous) return undefined;
  return `${COMPONENT_REPOS[release.component]}/compare/${releaseTag(previous)}...${releaseTag(release)}`;
}

export function latestRelease(component: Component): Release {
  const release = RELEASES.find((entry) => entry.component === component);
  if (!release) throw new Error(`No release for ${component}`);
  return release;
}

/** The newest release of any component. The hero callout links to it. */
export const LATEST_RELEASE: Release = RELEASES[0] as Release;

/** "2026-12-08" becomes "Dec 8, 2026". Fixed locale and UTC, so the build output is stable. */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export interface ReleaseDay {
  readonly date: string;
  readonly releases: readonly Release[];
}

/** Releases grouped by date, newest first. RELEASES is already in that order. */
export function releasesByDay(): readonly ReleaseDay[] {
  const days: { date: string; releases: Release[] }[] = [];
  for (const release of RELEASES) {
    const last = days.at(-1);
    if (last && last.date === release.date) {
      last.releases.push(release);
    } else {
      days.push({ date: release.date, releases: [release] });
    }
  }
  return days;
}

export const CHANGELOG_DESCRIPTION =
  "Every Feedback Duck release in one place: SDK and Worker versions, dates, breaking changes, upgrade notes, and a version compatibility table.";

/** Checks that the site version constants match the newest changelog entries. */
export function versionsInSync(): boolean {
  return (
    latestRelease("sdk").version === SDK_VERSION &&
    latestRelease("worker").version === WORKER_VERSION
  );
}

export interface TextPart {
  readonly text: string;
  /** True for an API name, a route, a config key, or an R2 prefix. The page shows it in <code>. */
  readonly code: boolean;
}

// Routes, /v2/ paths, fields.* options, camelCase names, calls like head(), CONSTANT_KEYS, and R2 prefixes.
const CODE_TOKEN =
  /((?:GET|POST|PUT) \/[\w/-]+|\/v\d\/[\w/-]*|\bfields\.\w+|\b[a-z]{2,}[A-Z][A-Za-z]*\b|\b\w+\(\)|\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b|\b(?:shots|voice|video)\/)/;

/** Splits release text into plain and code parts. split() with one capture group puts matches at odd indexes. */
export function codeParts(text: string): readonly TextPart[] {
  return text
    .split(CODE_TOKEN)
    .map((part, index) => ({ text: part, code: index % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}
