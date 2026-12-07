// Markdown twin of the home page (/index.md). It follows the page order and has no code blocks.
// Build every line from the home content constants, so the page and this file never drift.

import { REPO_LINKS } from "../infrastructure/site-links.ts";
import { AGENT_PROMPT, AGENT_URLS, siteUrl } from "./agent-content.ts";
import {
  FEATURE_GROUPS,
  HOME_DOCS,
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

> In-app bug reports, delivered as GitHub issues. Open source SDKs for iOS, Android, Flutter, and React Native, plus one stateless Cloudflare Worker that you host.

Users talk or type. Your Worker opens a labeled issue in your own repository. The Worker stores no report text.

- Docs: ${docsUrl(HOME_DOCS.overview)} (Markdown: ${AGENT_URLS.docsMarkdown})
- Agent skill: ${AGENT_URLS.skill}
- Worker: ${REPO_LINKS.worker}
- SDK: ${REPO_LINKS.sdk}
- Deploy to Cloudflare: ${REPO_LINKS.deployUrl}

## SDK platforms

${platforms}

## Features

${features}

[Read the docs](${docsUrl(HOME_DOCS.overview)})

## How Feedback Duck works

Four steps from a shaken phone to a triaged issue.

${steps}

## Talk instead of typing

Voice input and voice notes are optional. Both stay off until your app opts in.

${voice}

[Voice input docs](${docsUrl(HOME_DOCS.voice)})

## Privacy stance

Built to keep user reports inside the repository you control.

${privacy}

[Read the privacy page](${AGENT_URLS.privacy})

## Self-host setup in 4 steps

You own the Worker repository, the GitHub App, and every stored issue.

${selfHost}

[Full setup docs](${docsUrl(HOME_DOCS.selfHost)})

## Install with your AI agent

Paste this line into your coding agent. It reads the Feedback Duck skill, shows you a plan, and waits for your "yes" before it changes files.

${AGENT_PROMPT}

Skill file: ${AGENT_URLS.skill}
`;
}
