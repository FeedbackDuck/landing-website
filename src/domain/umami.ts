export const UMAMI_ENDPOINT = "https://u.eslamx7.com/script.js";

// Provisioned Umami website for feedbackduck.eslamx.com.
export const DEFAULT_UMAMI_WEBSITE_ID = "04b41f05-1b41-49c4-8148-7d3d07d444b6";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUmamiWebsiteId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function resolveUmamiWebsiteId(raw: string | null | undefined): string {
  return raw?.trim() ?? "";
}

export function resolveUmamiWebsiteIdOrDefault(
  raw: string | null | undefined,
  fallback: string = DEFAULT_UMAMI_WEBSITE_ID,
): string {
  const candidate = resolveUmamiWebsiteId(raw);
  return isValidUmamiWebsiteId(candidate) ? candidate : fallback;
}
