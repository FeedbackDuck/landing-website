// Generates neutral placeholder shots for the home page.
// Real iOS Simulator captures replace these files later.
// Usage: node scripts/make-placeholders.mjs
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const shots = [
  {
    file: "hero-form.png",
    width: 780,
    height: 1688,
    label: "Send feedback form",
    detail: "iPhone screenshot slot",
  },
  {
    file: "hero-issue.png",
    width: 1200,
    height: 900,
    label: "GitHub issue",
    detail: "Issue screenshot slot",
  },
  { file: "how-1.png", width: 1200, height: 800, label: "Shake or tap", detail: "Step 01 slot" },
  {
    file: "how-2.png",
    width: 1200,
    height: 800,
    label: "Write and markup",
    detail: "Step 02 slot",
  },
  { file: "how-3.png", width: 1200, height: 800, label: "Preview", detail: "Step 03 slot" },
  { file: "how-4.png", width: 1200, height: 800, label: "GitHub issue", detail: "Step 04 slot" },
];

const outDir = new URL("../src/assets/shots/", import.meta.url);
await mkdir(outDir, { recursive: true });

for (const shot of shots) {
  const fontSize = Math.round(shot.width / 24);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${shot.width}" height="${shot.height}" viewBox="0 0 ${shot.width} ${shot.height}">
  <rect width="100%" height="100%" fill="#f7f7f7"/>
  <rect x="${shot.width * 0.04}" y="${shot.height * 0.04}" width="${shot.width * 0.92}" height="${shot.height * 0.92}" fill="none" stroke="#d4d7dd" stroke-width="4" stroke-dasharray="18 14"/>
  <text x="50%" y="46%" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${fontSize}" font-weight="700" fill="#1b2028">${shot.label}</text>
  <text x="50%" y="54%" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(fontSize * 0.6)}" fill="#5c626b">${shot.detail}</text>
  <text x="50%" y="60%" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(fontSize * 0.45)}" fill="#5c626b">Placeholder · replace with a real capture</text>
</svg>`;
  await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9 })
    .toFile(new URL(shot.file, outDir).pathname);
  process.stdout.write(`wrote src/assets/shots/${shot.file}\n`);
}
