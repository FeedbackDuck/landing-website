export type Locale = "en";

export function getTextDirection(_locale: Locale): "ltr" | "rtl" {
  return "ltr";
}

export function localizedHref(_locale: Locale, path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}
