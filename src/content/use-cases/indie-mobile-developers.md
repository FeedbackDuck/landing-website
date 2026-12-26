---
title: "Free Self-Hosted In-App Feedback for Indie Mobile Developers"
description: "Ship in-app bug reporting across iOS, Android, Flutter, and Expo on Cloudflare Free tier. One Worker hosts a D1 Dashboard and 5 issue channels."
audience: "Indie Mobile Developers"
platforms:
  - "iOS"
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Cloudflare Workers Free plan limits"
    url: "https://developers.cloudflare.com/workers/platform/pricing/"
    checkedOn: "2026-12-11"
  - label: "Cloudflare R2 Free tier pricing"
    url: "https://developers.cloudflare.com/r2/pricing/"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck Worker on GitHub"
    url: "https://github.com/FeedbackDuck/worker"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
related:
  - "privacy-first-open-source-apps"
relatedGuides:
  - "mobile-feedback-to-github-issues"
  - "testflight-feedback-to-github-issues"
order: 1
---

Indie mobile developers often ship two, five, or ten small apps at once. Per-app SaaS bug reporters quickly cost $29 to $200+ per month once you add a second app or pass a 20-report free cap. Feedback Duck lets you deploy one Cloudflare Worker with a built-in D1 triage Dashboard once and route bug reports from every iOS, Android, Flutter, and Expo app you build into GitHub, Linear, Jira Cloud, GitLab, or webhooks for $0.

## Why indie devs outgrow SaaS free tiers fast

- **Per-app project caps:** Many hosted feedback tools cap free tiers at 1 app or 1 team seat, forcing an upgrade the day you start a side project or invite a designer.
- **Integration paywalls:** Syncing reports to GitHub, Linear, or Jira often sits behind $29 to $199/month paid tiers.
- **Zero-server simplicity:** Running a VPS with Postgres and Docker just to receive 15 bug reports a week creates weekend maintenance you do not want. Feedback Duck runs on serverless Cloudflare Workers + D1 + R2 with zero servers to patch.

## One Worker for your entire app portfolio

With Feedback Duck Worker `v6.1.0`, you add apps and channel routing rules directly in the Dashboard (or import an existing v4 `apps.json` with `bun run migrate:apps-json`):

```json
{
  "app-one-ios": { "repo": "your-org/app-one-ios", "enabled": true, "origins": [] },
  "app-one-android": { "repo": "your-org/app-one-android", "enabled": true, "origins": [] },
  "app-two-flutter": { "repo": "your-org/app-two", "enabled": true, "origins": [] }
}
```

When you launch a new app next month, you add it in the Dashboard in seconds and install the SDK. No new server, no extra VPS, and no new SaaS invoice.

## Real cost on Cloudflare Free tier

- **Cloudflare Workers Free + Static Assets:** Up to 100,000 API requests per day, with the React and shadcn-admin Dashboard SPA served on Workers Static Assets at zero Worker CPU. Direct presigned R2 `PUT` uploads keep media bytes off Worker CPU.
- **Cloudflare D1 Free:** Serverless SQLite storing your inbox, FTS5 full-text search, notes, encrypted channel tokens, and delivery outbox at $0 for indie volume.
- **Cloudflare R2 Free:** Up to 10 GB of storage per month and zero egress fees. Adding 90-day lifecycle rules on `shots/`, `voice/`, and `video/` keeps storage tiny automatically.
- **Multi-channel delivery:** Fan out to GitHub Issues, Linear, Jira Cloud, GitLab, or HMAC webhooks at $0 with no seat or channel caps.

## Ship faster with coding agents

Feedback Duck ships first-class agent docs (`llms.txt`, `SKILL.md`, and `npx skills add FeedbackDuck/sdk`) so coding agents can wire your [iOS](/docs/ios/), [Android](/docs/android/), [Flutter](/docs/flutter/), or [React Native / Expo](/docs/react-native/) app in minutes without inventing outdated API calls.

## Recommended indie setup

1. Deploy [FeedbackDuck/worker](https://github.com/FeedbackDuck/worker) to a custom subdomain like `feedback.yourdomain.com` using the [self-host docs](/docs/).
2. Keep `bubble` and `shake` on `beta` mode so TestFlight and debug testers can report bugs immediately while store builds stay minimal.
3. Add a "Send feedback" row inside Settings wired to `FeedbackDuck.present()`.
4. Keep `fields.video = optional` with `fields.videoAudio = false` on private repos so testers can attach 30 s clips without adding microphone permissions.
