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

The site serves the v1 request schema at `/contract/feedback.v1.schema.json`.
