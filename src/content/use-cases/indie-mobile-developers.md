---
title: "Free Self-Hosted In-App Feedback for Indie Mobile Developers"
description: "Ship in-app bug reporting across iOS, Android, Flutter, and Expo on Cloudflare Workers Free tier. One Worker serves all your apps into GitHub Issues."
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
updatedAt: "2026-12-11"
related:
  - "privacy-first-open-source-apps"
relatedGuides:
  - "mobile-feedback-to-github-issues"
  - "testflight-feedback-to-github-issues"
order: 1
---

Indie mobile developers often ship two, five, or ten small apps at once. Per-app SaaS bug reporters quickly cost $29 to $200+ per month once you add a second app or pass a 20-report free cap. Feedback Duck lets you deploy one stateless Cloudflare Worker once and route bug reports from every iOS, Android, Flutter, and Expo app you build directly into each app's GitHub repository for $0.

## Why indie devs outgrow SaaS free tiers fast

- **Per-app project caps:** Many hosted feedback tools cap free tiers at 1 app or 1 team seat, forcing an upgrade the day you start a side project or invite a designer.
- **Extra dashboards to check:** When you already triage code, releases, and PRs inside GitHub, checking a separate bug portal every morning slows you down.
- **No-database simplicity:** Running a VPS with Postgres and Docker just to receive 15 bug reports a week creates weekend maintenance you do not want.

## One Worker for your entire app portfolio

With Feedback Duck, you register one private GitHub App, install it on the repositories or organizations you own, and add one entry per app in `apps.json`:

```json
{
  "app-one-ios": { "repo": "your-org/app-one-ios", "enabled": true, "origins": [] },
  "app-one-android": { "repo": "your-org/app-one-android", "enabled": true, "origins": [] },
  "app-two-flutter": { "repo": "your-org/app-two", "enabled": true, "origins": [] }
}
```

When you launch a new app next month, you add one JSON line, deploy your Worker, and install the SDK. No new server, no new database, and no new SaaS invoice.

## Real cost on Cloudflare Free tier

- **Cloudflare Workers Free:** Up to 100,000 requests per day with a 10 ms CPU limit per request. Feedback Duck Worker `v4.0.2` uses presigned R2 `PUT` uploads so media bytes never pass through Worker CPU (lightweight reports stay within Workers Free, while heavy multi-media reports can occasionally exceed 10 ms CPU).
- **Cloudflare R2 Free:** Up to 10 GB of storage per month and zero egress fees. Adding 90-day lifecycle rules on `shots/`, `voice/`, and `video/` keeps storage tiny automatically.
- **GitHub Issues:** Free on both public and private GitHub repositories, with full label filtering (`bug`, `enhancement`, `feedback`, `from-app`, `platform:ios`, `platform:android`).

## Ship faster with coding agents

Feedback Duck ships first-class agent docs (`llms.txt`, `SKILL.md`, and `npx skills add FeedbackDuck/sdk`) so coding agents can wire your [iOS](/docs/ios/), [Android](/docs/android/), [Flutter](/docs/flutter/), or [React Native / Expo](/docs/react-native/) app in minutes without inventing outdated API calls.

## Recommended indie setup

1. Deploy [FeedbackDuck/worker](https://github.com/FeedbackDuck/worker) to a custom subdomain like `feedback.yourdomain.com` using the [self-host docs](/docs/).
2. Keep `bubble` and `shake` on `beta` mode so TestFlight and debug testers can report bugs immediately while store builds stay minimal.
3. Add a "Send feedback" row inside Settings wired to `FeedbackDuck.present()`.
4. Keep `fields.video = optional` with `fields.videoAudio = false` on private repos so testers can attach 30 s clips without adding microphone permissions.
