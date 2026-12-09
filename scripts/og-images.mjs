// Build the 1200x630 social images in public/og/. Run with: pnpm run og
// Source of the mark: products/feedback-duck/.factory/brand/feedback-duck.svg (inlined below).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "og");

// Colours from design.md: dark canvas, duck yellow, bill coral, ink.
const COLOR = {
  canvas: "#14171C",
  surface: "#1B2028",
  rule: "#3A4252",
  ink: "#F7F7F7",
  muted: "#B4BAC5",
  yellow: "#F5B722",
  coral: "#E66024",
};

const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

const MARK = `
  <rect x="328" y="112" width="148" height="66" rx="33" fill="${COLOR.coral}"/>
  <path fill="${COLOR.yellow}" d="M276 54A84 84 0 0 1 360 138V296A92 92 0 0 1 268 388H184L104 440Q92 447 95 434L114 385A90 90 0 0 1 56 300A90 90 0 0 1 146 210H192V138A84 84 0 0 1 276 54Z"/>
  <circle cx="292" cy="126" r="26" fill="${COLOR.surface}"/>
  <path d="M134 268Q186 334 274 294" stroke="${COLOR.surface}" stroke-width="30" stroke-linecap="round"/>
`;

export const PAGES = [
  {
    file: "home",
    tag: "Open source",
    title: ["In-app feedback", "that opens GitHub issues"],
    subtitle: [
      "SDKs for iOS, Android, Flutter, and React Native.",
      "One Cloudflare Worker that you host.",
    ],
  },
  {
    file: "docs",
    tag: "Documentation",
    title: ["Self-host the Worker,", "add the SDK"],
    subtitle: ["Cloudflare Worker, GitHub App, apps.json,", "and one SDK for each platform."],
  },
  {
    file: "ios",
    tag: "iOS SDK",
    title: ["Feedback for", "Swift and SwiftUI apps"],
    subtitle: [
      "Add the package with Swift Package Manager.",
      "Bug reports arrive as GitHub issues.",
    ],
  },
  {
    file: "android",
    tag: "Android SDK",
    title: ["Feedback for Kotlin", "and Compose apps"],
    subtitle: ["Add the library with Gradle.", "Bug reports arrive as GitHub issues."],
  },
  {
    file: "flutter",
    tag: "Flutter SDK",
    title: ["Feedback for", "Flutter apps"],
    subtitle: ["One Dart API for iOS and Android.", "Bug reports arrive as GitHub issues."],
  },
  {
    file: "react-native",
    tag: "React Native SDK",
    title: ["Feedback for React", "Native and Expo apps"],
    subtitle: ["One TypeScript API for iOS and Android.", "Bug reports arrive as GitHub issues."],
  },
  {
    file: "changelog",
    tag: "Changelog",
    title: ["Every release,", "in the open"],
    subtitle: ["SDK and Worker releases with dates,", "breaking changes, and upgrade notes."],
  },
  {
    file: "privacy",
    tag: "Privacy",
    title: ["No central collector.", "You own the data."],
    subtitle: ["Your Worker. Your GitHub repository.", "Cookie-free analytics on this site."],
  },
];

const escapeXml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const lines = (items, x, y, size, step, fill, weight) =>
  items
    .map(
      (line, index) =>
        `<text x="${x}" y="${y + index * step}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

export function buildSvg(page) {
  const tagWidth = Math.round(page.tag.length * 15.5 + 44);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${COLOR.canvas}"/>
  <rect x="0" y="0" width="${WIDTH}" height="10" fill="${COLOR.yellow}"/>
  <g transform="translate(838 128) scale(0.7)">${MARK}</g>
  <rect x="72" y="84" width="${tagWidth}" height="48" rx="3" fill="${COLOR.yellow}"/>
  <text x="94" y="117" font-family="${FONT}" font-size="26" font-weight="700" fill="${COLOR.surface}">${escapeXml(page.tag)}</text>
  ${lines(page.title, 72, 246, 62, 76, COLOR.ink, 800)}
  ${lines(page.subtitle, 72, 436, 31, 44, COLOR.muted, 400)}
  <rect x="72" y="538" width="${WIDTH - 144}" height="2" fill="${COLOR.rule}"/>
  <text x="72" y="584" font-family="${FONT}" font-size="28" font-weight="700" fill="${COLOR.ink}">Feedback Duck</text>
  <text x="${WIDTH - 72}" y="584" text-anchor="end" font-family="${FONT}" font-size="26" fill="${COLOR.muted}">feedbackduck.eslamx.com</text>
</svg>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir(OUT_DIR, { recursive: true });
  for (const page of PAGES) {
    const png = await sharp(Buffer.from(buildSvg(page)))
      .png({ compressionLevel: 9 })
      .toBuffer();
    await writeFile(join(OUT_DIR, `${page.file}.png`), png);
    process.stdout.write(`public/og/${page.file}.png ${png.length} bytes\n`);
  }
}
