export interface PrivacyRule {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly details: readonly string[];
}

export const PRIVACY_RULES: readonly PrivacyRule[] = [
  {
    id: "no-central-service",
    title: "Self-hosted Worker model",
    summary: "Feedback Duck operates no shared SaaS collector.",
    details: [
      "You deploy FeedbackDuck/worker into your own Cloudflare account and install your own GitHub App on your repositories.",
      "If you use the project owner's Worker instance for the owner's apps, the same Worker code and storage rules apply directly under the owner's Cloudflare and GitHub accounts.",
      "The SDK has no default endpoint URL and sends nothing until you configure an HTTPS Worker endpoint.",
    ],
  },
  {
    id: "worker-zero-logs",
    title: "Zero Worker logs, your own D1 database",
    summary: "Reports stay inside your own Cloudflare account with optional auto-purge.",
    details: [
      "wrangler.jsonc keeps workers_dev off, preview_urls off, observability.enabled set to false, and Logpush disabled.",
      "Worker v5.0 stores validated reports, triage notes, and delivery status inside your own Cloudflare D1 database, with optional retention_days auto-purge.",
      "Channel API tokens and webhook secrets are encrypted in D1 with AES-256-GCM under your ENCRYPTION_KEY Worker secret and never returned in plaintext.",
      "Screenshots, voice notes, and videos never pass through the Worker. The app sends them straight to R2 with a write-once signed URL that lives for 15 minutes.",
    ],
  },
  {
    id: "public-repo-guard",
    title: "Public repository guard",
    summary:
      "Email addresses, screenshots, voice notes, and videos never reach public GitHub issues.",
    details: [
      "Before creating an issue, the Worker inspects the repository private flag through the GitHub API.",
      "If the repository is public, the Worker drops the email and every media file. The upload route refuses public repositories, so no file is stored for them.",
      "Clients can also set publicRepo in FeedbackDuckConfig so the form hides email, screenshot, voice, and video on-device.",
    ],
  },
  {
    id: "local-quack-sounds",
    title: "Quack sounds stay on the device",
    summary: "The two sounds send no data.",
    details: [
      "The SDK ships two CC0 quack sounds. Quack A plays when the user taps the bubble or shakes the phone. Quack B plays after a successful send.",
      "iOS plays the file with System Sound Services and Android with SoundPool. Both play locally and send nothing to a server.",
    ],
  },
  {
    id: "r2-screenshots",
    title: "Private-repo screenshots in Cloudflare R2",
    summary: "Attached images expire after 90 days.",
    details: [
      "When fields.screenshot is not off, the SDK captures the screen only at the moment the user opens feedback, keeps it in memory until preview, and lets users paint black redaction boxes.",
      "On every platform, the native encoder strips JPEG APP1 to APP15 and COM metadata (including EXIF and GPS tags) and limits size to 460800 bytes and 2048 pixels per side.",
      "For private repositories, the Worker stores the JPEG under shots/<32-hex>.jpg in Cloudflare R2, serves GET/HEAD with nosniff, noindex, and sandbox CSP headers, and relies on a 90-day R2 lifecycle rule to delete expired images.",
    ],
  },
  {
    id: "r2-voice-notes",
    title: "On-device transcription and voice notes",
    summary: "Voice notes expire after 90 days.",
    details: [
      "When fields.voice is optional on a private repository, live transcription runs on the device (iOS 26+ SpeechAnalyzer and Android 13+ on-device SpeechRecognizer). Transcription stays on the device. Older systems record audio only.",
      "The optional voice note records AAC audio (.m4a, max 2:00, max 524,288 bytes). The attach toggle starts off by default.",
      "Audio leaves the device only when the user turns on the attach toggle on a private repository. The Worker stores the audio in Cloudflare R2 for 90 days.",
      "The Worker stores the audio under voice/<32-hex>.m4a and serves GET/HEAD /v2/a/<32-hex>.m4a with nosniff, noindex, sandbox CSP, and byte-range headers.",
    ],
  },
  {
    id: "r2-screen-videos",
    title: "Screen videos",
    summary: "Videos are opt-in, muted by default, and expire after 90 days.",
    details: [
      "When fields.video is optional on a private repository, the user can record up to 30 seconds of the app screen. The recording starts only after a tap on Record screen or a long-press on the bubble.",
      "The clip is H.264 video, muted by default. When the host opts into fields.videoAudio = true and the user grants microphone permission, the clip also includes device microphone voice (never app playback audio) and shows a live mic indicator on the stop pill. Only the app windows are recorded, and the bubble hides while recording. The user can play or delete the clip before send.",
      "The Worker stores the clip under video/<32-hex>.mp4 and serves GET/HEAD /v2/v/<32-hex>.mp4 with nosniff, noindex, sandbox CSP, and byte-range headers. A 90-day R2 lifecycle rule deletes it.",
    ],
  },
  {
    id: "rate-limit-keys",
    title: "Rate-limit keys and local drafts",
    summary: "Random installId tokens are never written to issues.",
    details: [
      "The SDK generates a random 16-byte base64url installId per app install and keeps pending feedback drafts in a single local JSON file on-device.",
      "The Worker reads installId only to enforce Cloudflare rate limits (3 reports and 3 upload requests per 60 seconds per install, 20 reports per 60 seconds per app) and omits installId from GitHub issues.",
      "On iOS, Sources/FeedbackDuck/Resources/PrivacyInfo.xcprivacy sets NSPrivacyTracking to false. It declares UserDefaults (CA92.1) plus optional PhotosorVideos and AudioData collection.",
    ],
  },
] as const;

export const SITE_ANALYTICS_DISCLOSURE = [
  "This documentation site (feedbackduck.eslamx.com) uses self-hosted Umami analytics at https://u.eslamx7.com/script.js.",
  "Analytics stay locked to feedbackduck.eslamx.com without cookies or personal identifiers.",
  "The analytics record anonymous page views and anonymous click events, such as which docs link or copy button you use. The tab keeps the campaign source of your first page in sessionStorage until you close the tab.",
  "Switching light or dark theme writes only the key feedback-duck-theme in your browser localStorage.",
  "The GitHub star button loads buttons.github.io, a GitHub-run script. It is the only third-party script on this site, apart from self-hosted Umami.",
] as const;

export const TRADEMARK_NOTE =
  "Apple, Swift, Android, Flutter, React, Cloudflare, and GitHub are trademarks of their owners. Logos come from Simple Icons and show compatibility only.";
