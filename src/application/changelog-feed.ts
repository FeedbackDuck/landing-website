// Text builders for /changelog.md and the Atom feed /changelog.xml.
// Both read RELEASES, so the page, the Markdown twin, and the feed never drift.
import { REPO_LINKS, SITE_ORIGIN } from "../infrastructure/site-links.ts";
import {
  CHANGELOG_DESCRIPTION,
  COMPATIBILITY,
  COMPONENT_LABELS,
  compareUrl,
  formatDate,
  latestRelease,
  RELEASES,
  type Release,
  releaseId,
  releaseUrl,
} from "./changelog-content.ts";

export const CHANGELOG_PATH = "/changelog/";
export const CHANGELOG_MD_PATH = "/changelog.md";
export const CHANGELOG_FEED_PATH = "/changelog.xml";

function absolute(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}

export function releaseHeading(release: Release): string {
  return `${COMPONENT_LABELS[release.component]} ${release.version}`;
}

function releaseMd(release: Release): string {
  const compare = compareUrl(release);
  const links = [`[Release notes](${releaseUrl(release)})`];
  if (compare) links.push(`[Compare](${compare})`);
  const lines = [
    `### ${releaseHeading(release)}: ${release.title}`,
    "",
    `${formatDate(release.date)}${release.breaking ? " · Breaking change" : ""} · ${links.join(" · ")}`,
    "",
    release.summary,
    "",
    ...release.highlights.map((item) => `- ${item}`),
  ];
  if (release.upgrade) {
    lines.push("", `**Upgrade:** ${release.upgrade}`);
  }
  return lines.join("\n");
}

export function buildChangelogMarkdown(): string {
  const sdk = latestRelease("sdk");
  const worker = latestRelease("worker");
  const compat = [
    "| SDK | Worker | Transport | Status |",
    "| --- | --- | --- | --- |",
    ...COMPATIBILITY.map(
      (row) => `| ${row.sdk} | ${row.worker} | ${row.transport} | ${row.status} |`,
    ),
  ].join("\n");

  return `# Feedback Duck changelog

> ${CHANGELOG_DESCRIPTION}

- HTML version: ${absolute(CHANGELOG_PATH)}
- Atom feed: ${absolute(CHANGELOG_FEED_PATH)}
- Latest SDK: ${sdk.version} (${formatDate(sdk.date)}). ${REPO_LINKS.sdk}/releases
- Latest Worker: ${worker.version} (${formatDate(worker.date)}). ${REPO_LINKS.worker}/releases

## Compatibility

${compat}

## Releases

${RELEASES.map(releaseMd).join("\n\n")}
`;
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function entryHtml(release: Release): string {
  const items = release.highlights.map((item) => `<li>${escapeXml(item)}</li>`).join("");
  const upgrade = release.upgrade
    ? `<p><strong>Upgrade:</strong> ${escapeXml(release.upgrade)}</p>`
    : "";
  return `<p>${escapeXml(release.summary)}</p><ul>${items}</ul>${upgrade}<p><a href="${releaseUrl(release)}">Release notes on GitHub</a></p>`;
}

/** Atom 1.0 feed. Entry IDs are tag URIs, so they stay stable when the site moves. */
export function buildAtomFeed(): string {
  const updated = `${RELEASES[0]?.date ?? "2026-12-05"}T00:00:00Z`;
  const entries = RELEASES.map((release) => {
    const id = releaseId(release);
    const link = absolute(`${CHANGELOG_PATH}#${id}`);
    return `  <entry>
    <id>tag:feedbackduck.eslamx.com,${release.date}:${id}</id>
    <title>${escapeXml(`${releaseHeading(release)}: ${release.title}`)}</title>
    <link rel="alternate" type="text/html" href="${link}"/>
    <updated>${release.date}T00:00:00Z</updated>
    <category term="${release.component}" label="${COMPONENT_LABELS[release.component]}"/>
    <summary>${escapeXml(release.summary)}</summary>
    <content type="html">${escapeXml(entryHtml(release))}</content>
  </entry>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${absolute(CHANGELOG_PATH)}</id>
  <title>Feedback Duck releases</title>
  <subtitle>${escapeXml(CHANGELOG_DESCRIPTION)}</subtitle>
  <link rel="alternate" type="text/html" href="${absolute(CHANGELOG_PATH)}"/>
  <link rel="self" type="application/atom+xml" href="${absolute(CHANGELOG_FEED_PATH)}"/>
  <icon>${absolute("/favicon-32.png")}</icon>
  <logo>${absolute("/app-icon.png")}</logo>
  <author><name>Feedback Duck</name><uri>${REPO_LINKS.org}</uri></author>
  <updated>${updated}</updated>
${entries}
</feed>
`;
}
