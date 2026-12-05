import type { Locale } from "../domain/locale.ts";
import { TRANSLATIONS, type TranslationKey } from "./translations.ts";

export function t(key: TranslationKey, locale: Locale = "en"): string {
  return TRANSLATIONS[locale][key];
}
