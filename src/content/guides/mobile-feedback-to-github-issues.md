---
title: "Send In-App Mobile Bug Reports Straight to GitHub Issues"
description: "Turn in-app iOS, Android, Flutter, and Expo bug reports into a D1 triage Dashboard and labeled GitHub, Linear, Jira, GitLab, or webhook issues."
topic: "Architecture"
sourceType: "hands-on"
platforms:
  - "iOS"
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "GitHub Apps documentation"
    url: "https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps"
    checkedOn: "2026-12-11"
  - label: "GitHub REST API Issues"
    url: "https://docs.github.com/en/rest/issues/issues"
    checkedOn: "2026-12-11"
  - label: "Cloudflare Workers pricing and limits"
    url: "https://developers.cloudflare.com/workers/platform/pricing/"
    checkedOn: "2026-12-11"
  - label: "Cloudflare R2 pricing"
    url: "https://developers.cloudflare.com/r2/pricing/"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck Worker repository"
    url: "https://github.com/FeedbackDuck/worker"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
related:
  - "testflight-feedback-to-github-issues"
  - "google-play-beta-feedback"
  - "instabug-luciq"
order: 1
---

Most mobile teams already track bugs in GitHub Issues (or Linear, Jira, and GitLab), yet end-user reports still arrive through support email, TestFlight silos, or paid SaaS dashboards. You cannot ship a GitHub Personal Access Token inside a mobile binary without leaking it, so you need a small relay in the middle. Feedback Duck solves this with one self-hosted Cloudflare Worker, a serverless D1 triage Dashboard, and encrypted multi-channel delivery.

## Why not call GitHub directly from the app?

- **Secrets cannot live in mobile binaries:** Any token embedded in an `.ipa` or `.apk` can be extracted in seconds.
- **Prefilled `issues/new` links lose non-technical users:** Most beta testers and customers do not have a GitHub account, and prefilled URLs cannot attach screenshots, voice notes, or screen video.
- **Fine-grained PATs stop at one owner:** If your apps live across separate GitHub organizations, only a [GitHub App](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps) can mint short-lived installation tokens per repository.

## How the Worker architecture works

Feedback Duck Worker (`v6.1.0`) hosts both the ingest API and a React and shadcn-admin triage Dashboard on Workers Static Assets (zero Worker CPU for UI) while keeping media bytes off Worker CPU:

1. **Direct media upload (`POST /v2/uploads`):** When a report includes a screenshot, voice note, or screen video, the SDK asks your Worker for write-once presigned R2 `PUT` URLs signed for the exact content type, size, app, and report ID. The app uploads media bytes straight to your Cloudflare R2 bucket, so the Worker never buffers large files.
2. **Compact JSON report (`POST /v2/feedback`):** The app sends a small JSON payload with the message, report type (`bug`, `idea`, or `other`), minimal diagnostics, optional email, and uploaded media IDs.
3. **Allowlist, rate limits, and D1 inbox:** The Worker resolves `appId` from D1 `apps`, applies Cloudflare Rate Limiting bindings (per install and per app), and persists the report and pending channel deliveries in one D1 `batch()` call. Disabling an app in the Dashboard acts as an instant kill switch.
4. **Live public-repo privacy check:** Before creating a GitHub issue, the GitHub adapter reads the repository's `private` flag live from GitHub. If the repo is public, it drops email, voice notes, and screen video automatically.
5. **Multi-channel outbox fan-out:** The Worker neutralizes `@mentions`, issue cross-references, raw HTML, and auto-linked URLs before delivering via `ctx.waitUntil()` to your attached channels: [GitHub Issues](https://docs.github.com/en/rest/issues/issues) (with `bug`, `enhancement`, or `feedback`, `from-app`, and `platform:<name>` labels), Linear, Jira Cloud (ADF), GitLab, or HMAC-signed webhooks.

## One Worker routes every app you ship

You do not deploy one backend per app. Register each iOS, Android, Flutter, or Expo `appId` directly inside the Dashboard (or import an existing v4 `apps.json` with `bun run migrate:apps-json`):

```json
{
  "my-app-ios": {
    "repo": "your-org/my-app-ios",
    "enabled": true,
    "origins": []
  },
  "my-app-android": {
    "repo": "your-org/my-app-android",
    "enabled": true,
    "origins": []
  }
}
```

Native mobile apps send no `Origin` header, so `origins` stays empty. Web clients that POST directly to the Worker list their exact allowed browser origins for CORS.

## Storage, retention, and cost

- **Serverless Cloudflare D1:** Stores reports, FTS5 full-text search indexes, internal notes, AES-256-GCM encrypted channel tokens, and delivery outbox state inside your own Cloudflare account, with optional auto-purge (`retention_days`). Zero VPS or Postgres servers to maintain.
- **90-day media expiry:** Configure Cloudflare R2 lifecycle rules on `shots/`, `voice/`, and `video/` so uploaded attachments expire automatically after 90 days.
- **Free-tier friendly:** Cloudflare Workers Free includes 100,000 requests per day (plus free Workers Static Assets for the Dashboard), D1 includes generous free rows and storage, and [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/) includes 10 GB of monthly storage with zero egress fees.

## Security and spam guardrails

Because `appId` is public inside your client app, Feedback Duck layers defenses without forcing a WebView CAPTCHA:

- **Strict schema validation:** Unknown fields return `400`, oversized payloads return `413`, and disabled apps return `403`.
- **Soft rate limits plus kill switch:** Per-install, per-app, and Dashboard login rate limits slow bursts, and toggling an app off in the Dashboard stops a spam wave immediately.
- **Untrusted text handling:** Mentions, cross-repo `#123` refs, and link tokens are escaped or wrapped in code spans so hostile feedback cannot ping maintainers or trigger unwanted backlinks.
- **Offline drafts and delivery retry:** If a user submits without a network connection, the SDK saves the draft locally and retries later. If an upstream tracker returns a transient 5xx, the Dashboard lets you retry delivery with one click.

## Step-by-step setup

1. Follow the [self-host Worker guide](/docs/) to clone [FeedbackDuck/worker](https://github.com/FeedbackDuck/worker), provision D1 (`bun run db:migrate:remote`), set `ENCRYPTION_KEY` and Dashboard auth, configure R2 lifecycle rules, and deploy.
2. Add the native SDK to your app: [iOS (SwiftPM)](/docs/ios/), [Android (Gradle)](/docs/android/), [Flutter](/docs/flutter/), or [React Native / Expo](/docs/react-native/).
3. Test one report end to end and confirm it appears in your Dashboard inbox and connected channels.
