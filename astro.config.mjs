import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://feedbackduck.eslamx.com",
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Bricolage Grotesque",
      cssVariable: "--font-bricolage",
      weights: [400, 500, 600, 700, 800],
      subsets: ["latin"],
      fallbacks: [],
      optimizedFallbacks: false,
    },
    {
      provider: fontProviders.google(),
      name: "Tajawal",
      cssVariable: "--font-tajawal",
      weights: [400, 500, 700, 800],
      subsets: ["arabic", "latin"],
      fallbacks: [],
      optimizedFallbacks: false,
    },
  ],
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
