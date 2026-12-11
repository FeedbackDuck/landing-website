---
title: "Send In-App Mobile Bug Reports Straight to GitHub Issues"
description: "Turn in-app iOS, Android, Flutter, and Expo bug reports into labeled GitHub issues using a stateless Cloudflare Worker and R2. No database needed."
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
updatedAt: "2026-12-11"
related:
  - "testflight-feedback-to-github-issues"
  - "google-play-beta-feedback"
  - "instabug-luciq"
order: 1
---

Most mobile teams already track bugs in GitHub Issues, yet end-user reports still arrive through support email, TestFlight silos, or paid SaaS dashboards. You cannot ship a GitHub Personal Access Token inside a mobile binary without leaking it, so you need a small relay in the middle. Feedback Duck solves this with one stateless Cloudflare Worker and a GitHub App, with zero database to maintain.

## Why not call GitHub directly from the app?

- **Secrets cannot live in mobile binaries:** Any token embedded in an `.ipa` or `.apk` can be extracted in seconds.
- **Prefilled `issues/new` links lose non-technical users:** Most beta testers and customers do not have a GitHub account, and prefilled URLs cannot attach screenshots, voice notes, or screen video.
- **Fine-grained PATs stop at one owner:** If your apps live across separate GitHub organizations, only a [GitHub App](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps) can mint short-lived installation tokens per repository.

## How the stateless Worker architecture works

Feedback Duck Worker (`v4.0.2`) keeps media bytes off Worker CPU by splitting media uploads from issue creation (lightweight reports fit Workers Free, while heavy multi-media reports can still occasionally exceed the 10 ms Free CPU cap):

1. **Direct media upload (`POST /v2/uploads`):** When a report includes a screenshot, voice note, or screen video, the SDK asks your Worker for write-once presigned R2 `PUT` URLs signed for the exact content type, size, app, and report ID. The app uploads media bytes straight to your Cloudflare R2 bucket, so the Worker never buffers large files.
2. **Compact JSON report (`POST /v2/feedback`):** The app sends a small JSON payload with the message, report type (`bug`, `idea`, or `other`), minimal diagnostics, optional email, and uploaded media IDs.
3. **Allowlist and rate limits:** The Worker looks up `appId` in your static `apps.json` map and applies Cloudflare Rate Limiting bindings (per install and per app). Setting `"enabled": false` in `apps.json` and redeploying acts as a per-app kill switch.
4. **Live public-repo privacy check:** Before creating the issue, the Worker reads the repository's `private` flag live from GitHub. If the repo is public, the Worker drops email, voice notes, and screen video automatically.
5. **Sanitized GitHub issue creation:** The Worker neutralizes `@mentions`, issue cross-references, raw HTML, and auto-linked URLs before calling the [GitHub Issues REST API](https://docs.github.com/en/rest/issues/issues) with labels (`bug`, `enhancement`, or `feedback`, plus `from-app` and `platform:<name>`).

## One Worker routes every app you ship

You do not deploy one backend per app. Map every platform build in a single `apps.json` file:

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

- **Zero database:** GitHub Issues stores every report's text, labels, and triage state. No Postgres, D1, or KV namespace is required.
- **90-day media expiry:** Configure Cloudflare R2 lifecycle rules on `shots/`, `voice/`, and `video/` so uploaded attachments expire automatically after 90 days.
- **Free-tier friendly:** Cloudflare Workers Free includes 100,000 requests per day, and [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/) includes 10 GB of monthly storage with zero egress fees.

## Security and spam guardrails

Because `appId` is public inside your client app, Feedback Duck layers defenses without forcing a WebView CAPTCHA:

- **Strict schema validation:** Unknown fields return `400`, oversized payloads return `413`, and disabled apps return `403`.
- **Soft rate limits plus GitHub backstop:** Per-install and per-app Cloudflare rate limits slow bursts, and `enabled: false` stops a spam wave cleanly.
- **Untrusted text handling:** Mentions, cross-repo `#123` refs, and link tokens are escaped or wrapped in code spans so hostile feedback cannot ping maintainers or trigger unwanted backlinks.
- **Offline drafts:** If a user submits without a network connection or GitHub returns `502`, the SDK saves the draft locally and retries later without losing the report.

## Step-by-step setup

1. Follow the [self-host Worker guide](/docs/) to clone [FeedbackDuck/worker](https://github.com/FeedbackDuck/worker), run `bun run setup:github-app`, configure R2 lifecycle rules, and deploy.
2. Add the native SDK to your app: [iOS (SwiftPM)](/docs/ios/), [Android (Gradle)](/docs/android/), [Flutter](/docs/flutter/), or [React Native / Expo](/docs/react-native/).
3. Test one report end to end and confirm the labeled issue opens in your target repository.
