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
    title: "No Worker logs or report database",
    summary: "The Cloudflare Worker holds zero report text at rest.",
    details: [
      "wrangler.jsonc keeps workers_dev off, preview_urls off, observability.enabled set to false, and Logpush disabled.",
      "The Worker parses the JSON payload in memory, validates it against v1 rules, and opens a GitHub issue via the GitHub App installation token.",
      "GitHub stores the created issue inside your configured repository.",
    ],
  },
  {
    id: "public-repo-guard",
    title: "Public repository guard",
    summary: "Email addresses and screenshots never reach public GitHub issues.",
    details: [
      "Before creating an issue, the Worker inspects the repository private flag through the GitHub API.",
      "If the repository is public, the Worker drops both the email field and any attached screenshot.",
      "Clients can also set publicRepo in FeedbackDuckConfig so the form hides the email field and the screenshot row on-device.",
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
    summary: "Attached images expire after 180 days.",
    details: [
      "When fields.screenshot is not off, the SDK captures the screen only at the moment the user opens feedback, keeps it in memory until preview, and lets users paint black redaction boxes.",
      "On iOS and Android, the encoder strips JPEG APP1 to APP15 and COM metadata (including EXIF and GPS tags) and limits size to 460800 bytes and 2048 pixels per side.",
      "For private repositories, the Worker stores the JPEG under shots/<32-hex>.jpg in Cloudflare R2, serves GET/HEAD with nosniff, noindex, and sandbox CSP headers, and relies on a 180-day R2 lifecycle rule to delete expired images.",
    ],
  },
  {
    id: "rate-limit-keys",
    title: "Rate-limit keys and local drafts",
    summary: "Random installId tokens are never written to issues.",
    details: [
      "The SDK generates a random 16-byte base64url installId per app install and keeps pending feedback drafts in a single local JSON file on-device.",
      "The Worker reads installId only to enforce Cloudflare rate limits (3 reports per 60 seconds per install, 20 reports per 60 seconds per app) and omits installId from GitHub issues.",
      "On iOS, Sources/FeedbackDuck/Resources/PrivacyInfo.xcprivacy sets NSPrivacyTracking to false and declares UserDefaults (CA92.1) plus optional PhotosorVideos collection for screenshots.",
    ],
  },
] as const;

export const SITE_ANALYTICS_DISCLOSURE = [
  "This documentation site (feedbackduck.eslamx.com) uses self-hosted Umami analytics at https://u.eslamx7.com/script.js.",
  "Analytics stay locked to feedbackduck.eslamx.com without cookies or personal identifiers.",
  "Switching light or dark theme writes only the key feedback-duck-theme in your browser localStorage.",
  "The GitHub star button loads buttons.github.io, a GitHub-run script. It is the only third-party script on this site, apart from self-hosted Umami.",
] as const;
