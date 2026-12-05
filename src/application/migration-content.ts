// Migration rows quote the removed v1 API on purpose, so users can search for the old names.
// This module is not part of the v1-marker scan in agent-content.test.ts.

export interface MigrationRow {
  readonly v1: string;
  readonly v2: string;
}

/** Copied from the SDK CHANGELOG, 2.0.0 breaking changes. */
export const SDK_MIGRATION_ROWS: readonly MigrationRow[] = [
  {
    v1: "FeedbackDuckConfig(..., isPublicRepo: true)",
    v2: 'FeedbackDuckConfig(..., publicRepo: FeedbackDuckPublicRepo(slug: "owner/name"))',
  },
  {
    v1: "FeedbackDuckConfig(..., isPublicRepo = true)",
    v2: 'FeedbackDuckConfig(..., publicRepo = FeedbackDuckPublicRepo("owner/name"))',
  },
  { v1: "screenshots: false", v2: "fields: FeedbackDuckFields(screenshot: .off)" },
  {
    v1: "screenshots = false",
    v2: "fields = FeedbackDuckFields(screenshot = FeedbackDuckFieldMode.Off)",
  },
  { v1: "Deprecated iOS initializer", v2: "One initializer with grouped options" },
  { v1: "branding", v2: "branding (no change)" },
] as const;
