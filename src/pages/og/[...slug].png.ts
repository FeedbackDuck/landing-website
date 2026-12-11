import { getCollection } from "astro:content";
import { OGImageRoute } from "astro-og-canvas";

interface OgPageMeta {
  readonly title: string;
  readonly description: string;
}

const comparisons = await getCollection("compare");
const guides = await getCollection("guides");
const useCases = await getCollection("useCases");

const pages: Record<string, OgPageMeta> = {
  compare: {
    title: "Compare Feedback Duck to Mobile Bug Reporting Tools",
    description:
      "Fair, sourced comparisons of Feedback Duck with Luciq (Instabug), Shake, Sentry User Feedback, Gleap, and Wiredash.",
  },
  guides: {
    title: "Mobile In-App Feedback and GitHub Issues Guides",
    description:
      "Practical guides for TestFlight, Google Play beta testing, shake-to-report capture, and store privacy labels.",
  },
  "use-cases": {
    title: "Self-Hosted Mobile Bug Reporting Use Cases",
    description:
      "How indie developers and privacy-first open-source teams run in-app bug reporting without SaaS fees.",
  },
};

for (const entry of comparisons) {
  pages[`compare/${entry.id}`] = {
    title: entry.data.title,
    description: entry.data.description,
  };
}

for (const entry of guides) {
  pages[`guides/${entry.id}`] = {
    title: entry.data.title,
    description: entry.data.description,
  };
}

for (const entry of useCases) {
  pages[`use-cases/${entry.id}`] = {
    title: entry.data.title,
    description: entry.data.description,
  };
}

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getSlug: (path) => path,
  getImageOptions: (_path, page) => ({
    title: page.title,
    description: page.description,
    bgGradient: [
      [20, 23, 28],
      [27, 32, 40],
    ],
    border: {
      color: [245, 183, 34],
      width: 14,
      side: "inline-start",
    },
    padding: 64,
    logo: {
      path: "./public/app-icon.png",
      size: [84],
    },
    fonts: [
      "./src/assets/fonts/bricolage-grotesque-400.ttf",
      "./src/assets/fonts/bricolage-grotesque-700.ttf",
    ],
    font: {
      title: {
        color: [247, 247, 247],
        size: 54,
        weight: "Bold",
        lineHeight: 1.15,
        families: ["Bricolage Grotesque"],
      },
      description: {
        color: [180, 186, 197],
        size: 27,
        weight: "Normal",
        lineHeight: 1.4,
        families: ["Bricolage Grotesque"],
      },
    },
  }),
});
