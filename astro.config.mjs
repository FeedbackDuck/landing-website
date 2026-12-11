import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { parseIndexNowKey } from "./src/domain/indexnow.ts";

function loadContentUpdatedDates() {
  const map = new Map();
  const sections = [
    { dir: "./src/content/compare", prefix: "/compare" },
    { dir: "./src/content/guides", prefix: "/guides" },
    { dir: "./src/content/use-cases", prefix: "/use-cases" },
  ];

  for (const section of sections) {
    if (!existsSync(section.dir)) continue;
    let latest = "";
    for (const file of readdirSync(section.dir)) {
      if (!file.endsWith(".md")) continue;
      const slug = file.slice(0, -3);
      const content = readFileSync(join(section.dir, file), "utf8");
      const match = /^updatedAt:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m.exec(content);
      if (match?.[1]) {
        map.set(`${section.prefix}/${slug}/`, match[1]);
        if (match[1] > latest) latest = match[1];
      }
    }
    if (latest) {
      map.set(`${section.prefix}/`, latest);
    }
  }
  return map;
}

function indexNowKeyFileIntegration() {
  return {
    name: "indexnow-key-file",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const key = parseIndexNowKey(process.env);
        if (!key) return;
        writeFileSync(join(fileURLToPath(dir), `${key}.txt`), `${key}\n`, "utf8");
      },
    },
  };
}

const contentUpdatedDates = loadContentUpdatedDates();

export default defineConfig({
  site: "https://feedbackduck.eslamx.com",
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, "");
        return !/(^|\/)404(\.html)?$/.test(pathname);
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const updatedAt = contentUpdatedDates.get(pathname);
        if (updatedAt) {
          item.lastmod = updatedAt;
        }
        return item;
      },
    }),
    indexNowKeyFileIntegration(),
  ],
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
