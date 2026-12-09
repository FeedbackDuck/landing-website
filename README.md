# Feedback Duck Website

Static Astro site for Feedback Duck at `https://feedbackduck.eslamx.com`.
Deploys to Cloudflare Workers Static Assets under the MIT license.

## Commands

Run these commands inside this repository:

- `pnpm install` to install packages.
- `pnpm dev` to start the local Astro server.
- `./scripts/verify.sh` to run typecheck, Biome, unit tests, Astro build, Wrangler dry-run, secret check, and Umami audit.
- `pnpm run deploy` to build and deploy static assets to Cloudflare Workers. Never use `pnpm deploy`: that is a pnpm built-in.
- `pnpm run og` to regenerate the Open Graph images in `public/og/`.

## Contract

The site serves two JSON Schemas, copied verbatim from `FeedbackDuck/worker/contract/`:

- `/contract/feedback.v2.schema.json`: the report body of `POST /v2/feedback`.
- `/contract/uploads.v2.schema.json`: the `POST /v2/uploads` request (Worker 4.0.0 and later).

## Changelog

`/changelog/`, `/changelog.md`, and the Atom feed `/changelog.xml` all read `RELEASES` in `src/application/changelog-content.ts`.

After each SDK or Worker release:

1. Add the release at the top of `RELEASES`. Take the date and the notes from the repo `CHANGELOG.md`.
2. Set `SDK_VERSION` or `WORKER_VERSION` in `src/infrastructure/site-links.ts`. A unit test fails when the two files disagree.
3. Copy any changed schema from `worker/contract/` into `public/contract/`.
4. Update the docs content and `SKILL.md` text for the new features, then run `./scripts/verify.sh`.
5. Deploy with `pnpm run deploy`, then run `./scripts/sync-skill.sh` in the SDK repository.

## Files for AI agents

The site serves these files for coding agents (Claude Code, Codex, Cursor):

| Path | Content |
| :--- | :--- |
| `/SKILL.md` | Agent skill that adds Feedback Duck to an iOS, Android, Flutter, or React Native app. |
| `/llms.txt` | Index of the agent files (llms.txt format). |
| `/llms-full.txt` | Docs and `SKILL.md` in one file. |
| `/index.md`, `/docs.md`, `/changelog.md` | Markdown versions of the home, docs, and changelog pages. |
| `/changelog.xml` | Atom feed of every SDK and Worker release. |
| `/.well-known/agent-skills/index.json` | Discovery index for `npx skills add feedbackduck.eslamx.com`. |

Users paste one line into their agent: `Add Feedback Duck in-app feedback to this app. Fetch https://feedbackduck.eslamx.com/SKILL.md and follow it.`

`src/application/agent-content.ts` is the single source for all these files and for the agent prompt.
It builds the text from `docs-content.ts` and `home-content.ts`. Change a command there, and every page and agent file gets the change.
The index digest is the SHA-256 of `SKILL.md`, so the build updates it automatically.
`public/_headers` sets the content types, CORS, and `Link` headers. `public/robots.txt` allows AI agents and sets `ai-train=no`.
