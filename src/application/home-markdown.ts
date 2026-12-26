// Markdown twin of the home page (/index.md). It follows the page order and has no code blocks.
// Build every line from the home content constants, so the page and this file never drift.

import { REPO_LINKS, SDK_TAG, WORKER_TAG } from "../infrastructure/site-links.ts";
import { AGENT_PROMPT, AGENT_URLS, siteUrl } from "./agent-content.ts";
import { LATEST_RELEASE } from "./changelog-content.ts";
import {
  DASHBOARD_HIGHLIGHTS,
  FEATURE_GROUPS,
  HERO,
  HOME_DOCS,
  INTEGRATION_CHANNELS,
  PLATFORM_LINKS,
  PRIVACY_TILES,
  SELF_HOST_CHECKLIST,
  VOICE_FEATURES,
  WORKFLOW_STEPS,
} from "./home-content.ts";

function docsUrl(path: string): string {
  return siteUrl(path);
}

export function buildHomeMarkdown(): string {
  const platforms = PLATFORM_LINKS.map(
    (platform) =>
      `- [${platform.name}](${docsUrl(platform.href)})${platform.note ? ` (${platform.note})` : ""}`,
  ).join("\n");

  const dashboardHighlights = DASHBOARD_HIGHLIGHTS.map(
    (item) => `- **${item.title}.** ${item.body}`,
  ).join("\n");

  const channels = INTEGRATION_CHANNELS.map(
    (ch) => `- **${ch.name}** (${ch.protocol}): ${ch.body}`,
  ).join("\n");

  const features = FEATURE_GROUPS.map(
    (group) =>
      `### ${group.title}\n\n${group.lead}\n\n${group.features
        .map(
          (feature) =>
            `- **${feature.title}.** ${feature.body} [${feature.linkLabel}](${docsUrl(feature.href)})`,
        )
        .join("\n")}`,
  ).join("\n\n");

  const steps = WORKFLOW_STEPS.map((step) => `### ${step.tag}: ${step.title}\n\n${step.body}`).join(
    "\n\n",
  );

  const voice = VOICE_FEATURES.map((feature) => `- **${feature.title}.** ${feature.body}`).join(
    "\n",
  );

  const privacy = PRIVACY_TILES.map((tile) => `- **${tile.title}.** ${tile.body}`).join("\n");

  const selfHost = SELF_HOST_CHECKLIST.map(
    (item) => `${item.step}. **${item.title}.** ${item.body}`,
  ).join("\n");

  return `# Feedback Duck

> ${HERO.title} ${HERO.lead}

Latest: ${HERO.releaseLabel(LATEST_RELEASE)}, ${LATEST_RELEASE.title}. Versions: SDK ${SDK_TAG}, Worker ${WORKER_TAG}.

- Docs: ${docsUrl(HOME_DOCS.overview)} (Markdown: ${AGENT_URLS.docsMarkdown})
- Agent skill: ${AGENT_URLS.skill}
- Worker: ${REPO_LINKS.worker}
- SDK: ${REPO_LINKS.sdk}
- Deploy to Cloudflare: ${REPO_LINKS.deployUrl}
- Changelog: ${AGENT_URLS.changelog} (Markdown: ${AGENT_URLS.changelogMarkdown})

## SDK platforms

${platforms}

## Built-in triage Dashboard (Worker ${WORKER_TAG})

One Cloudflare Worker hosts both the ingest API and a React and shadcn-admin Dashboard backed by D1.

${dashboardHighlights}

### Multi-channel relay

${channels}

[Channel setup docs](${docsUrl(HOME_DOCS.channels)})

## Features

${features}

[Read the docs](${docsUrl(HOME_DOCS.overview)})

## How Feedback Duck works

Four steps from a shaken phone to a triaged issue.

${steps}

## Talk, type, or record the screen

Voice and screen video are optional. Each one stays off until your app opts in.

${voice}

The issue links each file by kind and length: Voice note (1:42) or Screen video (0:24). The Worker reads the length from the file. The client does not set it.

[Voice input docs](${docsUrl(HOME_DOCS.voice)}) · [Screen video docs](${docsUrl(HOME_DOCS.video)})

## Privacy stance

Built to keep user reports inside the Cloudflare account and channels you control.

${privacy}

[Read the privacy page](${AGENT_URLS.privacy})

## Self-host setup in 4 steps

You own the Cloudflare Worker, D1 database, R2 bucket, and every connected channel.

${selfHost}

[Full setup docs](${docsUrl(HOME_DOCS.selfHost)})

## Install with your AI agent

Paste this line into your coding agent. It reads the Feedback Duck skill, shows you a plan, and waits for your "yes" before it changes files.

${AGENT_PROMPT}

Skill file: ${AGENT_URLS.skill}
`;
}
