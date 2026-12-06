export interface MigrationRow {
  readonly v2: string;
  readonly v3: string;
}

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
