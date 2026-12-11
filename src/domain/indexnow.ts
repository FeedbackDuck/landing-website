const INDEXNOW_KEY_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;
const COMMITTED_HEX_KEY_FILE = /^[a-f0-9]{32,128}\.txt$/i;

/**
 * Parse and validate INDEXNOW_KEY from environment variables.
 * Returns null when unset so local builds succeed without secrets.
 * Throws if set to an invalid value (prevents path traversal when writing dist/<key>.txt).
 */
export function parseIndexNowKey(env: Readonly<Record<string, string | undefined>>): string | null {
  const raw = env.INDEXNOW_KEY?.trim();
  if (!raw) {
    return null;
  }
  if (!INDEXNOW_KEY_PATTERN.test(raw)) {
    throw new Error(
      "INDEXNOW_KEY must be 8 to 128 ASCII letters, digits, or hyphens (per IndexNow spec).",
    );
  }
  return raw;
}

/** Return any filename in public/ that looks like a committed IndexNow verification key file. */
export function findCommittedKeyFiles(fileNames: readonly string[]): string[] {
  return fileNames.filter((name) => COMMITTED_HEX_KEY_FILE.test(name));
}
