# Feedback Duck Website

Static Astro site for Feedback Duck at `https://feedbackduck.eslamx.com`.
Deploys to Cloudflare Workers Static Assets under the MIT license.

## Commands

Run these commands inside this repository:

- `pnpm install` to install packages.
- `pnpm dev` to start the local Astro server.
- `./scripts/verify.sh` to run typecheck, Biome, unit tests, Astro build, Wrangler dry-run, secret check, and Umami audit.
- `pnpm exec wrangler deploy` to deploy static assets to Cloudflare Workers.

## Contract

The site serves the v2 request schema at `/contract/feedback.v2.schema.json`.

## Files for AI agents

The site serves these files for coding agents (Claude Code, Codex, Cursor):

| Path | Content |
| :--- | :--- |
| `/SKILL.md` | Agent skill that adds Feedback Duck to an iOS, Android, Flutter, or React Native app. |
| `/llms.txt` | Index of the agent files (llms.txt format). |
| `/llms-full.txt` | Docs and `SKILL.md` in one file. |
| `/index.md`, `/docs.md` | Markdown versions of the home and docs pages. |
| `/.well-known/agent-skills/index.json` | Discovery index for `npx skills add feedbackduck.eslamx.com`. |

Users paste one line into their agent: `Add Feedback Duck in-app feedback to this app. Fetch https://feedbackduck.eslamx.com/SKILL.md and follow it.`

`src/application/agent-content.ts` is the single source for all these files and for the agent prompt.
It builds the text from `docs-content.ts` and `home-content.ts`. Change a command there, and every page and agent file gets the change.
The index digest is the SHA-256 of `SKILL.md`, so the build updates it automatically.
`public/_headers` sets the content types, CORS, and `Link` headers. `public/robots.txt` allows AI agents and sets `ai-train=no`.
