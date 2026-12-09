export interface MigrationRow {
  readonly v2: string;
  readonly v3: string;
}

export interface UpgradeRow {
  readonly before: string;
  readonly after: string;
}

/** Upgrade order for SDK 3.2.0. The Worker goes first, because 4.x still serves SDK 3.0 and 3.1. */
export const UPGRADE_32_STEPS = [
  "Deploy Worker 4.0.0 or later. It keeps the multipart form, so apps on SDK 3.0 and 3.1 keep working.",
  "Create the R2 API token and set R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY.",
  "Change the R2 lifecycle rules to 90 days and add one for video/.",
  "Update the app to SDK 3.2.0. The config needs no change. Set fields.video to optional to turn on screen video.",
] as const;

/** Wire changes from SDK 3.1.0 to 3.2.0. Source: FeedbackDuck/sdk CHANGELOG.md. */
export const UPGRADE_32_ROWS: readonly UpgradeRow[] = [
  {
    before: "POST /v2/feedback as multipart/form-data with the files",
    after:
      "POST /v2/uploads, one PUT per file to R2, then POST /v2/feedback as JSON with media IDs",
  },
  {
    before: "A report without media is multipart with one report part",
    after: "A report without media is application/json",
  },
  {
    before: "Media kinds: screenshot, audio",
    after: "Media kinds: screenshot, audio, video",
  },
  {
    before: "Media kept 180 days in R2",
    after: "Media kept 90 days in R2 (Worker 3.1.0 and later)",
  },
  {
    before: "Report timeout 30 s with media, else 8 s",
    after: "Report timeout 8 s always. Uploads use 30 s, a video PUT 120 s.",
  },
  {
    before: "No result for a Worker without media storage",
    after: "New result mediaUnavailable for 503 uploads_not_configured. The draft stays.",
  },
] as const;

/** Breaking changes from SDK/Worker v2.x to v3.0.0. */
export const SDK_MIGRATION_ROWS: readonly MigrationRow[] = [
  {
    v2: "Full feedback path in FeedbackDuckConfig.endpoint",
    v3: "Base Worker URL only (https://feedback.example.com). SDK posts to /v2/feedback.",
  },
  {
    v2: 'POST application/json ("v": 1) with base64 screenshot',
    v3: 'POST multipart/form-data (report "v": 2, screenshot JPEG, audio M4A)',
  },
  {
    v2: "Old screenshot URL env var (with path suffix)",
    v3: "MEDIA_BASE_URL (origin only, no path suffix)",
  },
  {
    v2: "/v1 feedback and media routes",
    v3: "Removed. Use POST /v2/feedback, /v2/s/<hex>.jpg, and /v2/a/<hex>.m4a.",
  },
  {
    v2: "No voice input. Message always required.",
    v3: "fields.voice (off default, optional). Empty message valid with audio.",
  },
  {
    v2: "No voice permissions required",
    v3: "When fields.voice is optional: add NSMicrophoneUsageDescription and NSSpeechRecognitionUsageDescription (iOS) and RECORD_AUDIO (Android).",
  },
] as const;
