---
title: "Privacy-First In-App Feedback for Open-Source Mobile Apps"
description: "Collect bug reports without third-party SaaS collectors. Feedback Duck drops emails and media on public repos, stores zero logs, and expires R2 media."
audience: "Privacy-First & Open-Source Teams"
platforms:
  - "iOS"
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Feedback Duck privacy architecture"
    url: "https://feedbackduck.eslamx.com/privacy/"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck Worker on GitHub"
    url: "https://github.com/FeedbackDuck/worker"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
  - label: "Apple App Privacy Details"
    url: "https://developer.apple.com/app-store/app-privacy-details/"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
related:
  - "indie-mobile-developers"
relatedGuides:
  - "app-store-privacy-play-data-safety-feedback"
  - "mobile-feedback-to-github-issues"
order: 2
---

Open-source and privacy-first mobile apps often avoid commercial feedback SDKs altogether. Closed-source binaries, persistent device identifiers, network-log capture, and third-party SaaS data processors clash with user expectations and F-Droid or App Store privacy promises. Feedback Duck is MIT-licensed end to end and built to collect only what the user explicitly types and previews.

## Architecture built for user trust

- **Zero central collector:** There is no hosted Feedback Duck server. Your app talks only to your own Cloudflare Worker, D1 database, and R2 bucket, and issues fan out to your connected channels (GitHub, Linear, Jira Cloud, GitLab, or HMAC webhooks).
- **Zero Worker logs, encrypted vault:** The Worker keeps Workers Logs off, stores reports only in your own Cloudflare D1 (with optional auto-purge), encrypts channel tokens with AES-256-GCM, and never writes the rate-limiting `installId` into issues.
- **Minimal diagnostics:** Every report sends only five non-identifying strings (`platform`, `osVersion`, `appVersion`, `build`, `locale`). The SDK never collects hardware IDs, advertising IDs, location, console logs, or network headers.
- **Auditable MIT source code:** Both [FeedbackDuck/sdk](https://github.com/FeedbackDuck/sdk) and [FeedbackDuck/worker](https://github.com/FeedbackDuck/worker) are public MIT repositories built on Apple frameworks on iOS and AndroidX + Jetpack Compose on Android, with zero third-party analytics dependencies.

## Built-in guardrails for public GitHub repositories

Routing anonymous app feedback into a public GitHub repository carries a real risk: a user might accidentally include a personal email address, a private screenshot, or a voice recording. Feedback Duck enforces live server-side and client-side safeguards:

1. **Live GitHub visibility check:** On every submission, the Worker queries the target repository's `private` status live from GitHub before creating the issue.
2. **Automatic PII and media stripping:** When the repo is public, the Worker forces `email`, voice notes, and screen video off and discards them before issue creation.
3. **Clear public-posting warning:** On public-repo apps, the SDK hides the email field, shows a preview banner stating "This will be posted publicly on GitHub", and gives GitHub users a direct link to open the issue under their own GitHub account instead.
4. **Sanitized Markdown output:** The Worker neutralizes `@mentions`, `#issue` cross-references, raw HTML, and auto-linked URLs so untrusted submissions cannot spam contributors or inject broken links.

## Short-lived media on private repositories

When your feedback lands in a private triage repository, you can safely enable screenshots, voice notes, and 30 s screen video while limiting retention:

- **90-day automatic R2 expiry:** Lifecycle rules on `shots/`, `voice/`, and `video/` remove media files automatically after 90 days.
- **On-device speech recognition:** When `fields.voice` is enabled, live dictation runs on-device (iOS 26+ `SpeechTranscriber`, Android 33+ `SpeechRecognizer`) with no third-party transcription API.
- **User-controlled preview:** Every user sees the exact payload before tapping Send and can redact sensitive regions on screenshots using the built-in hide tool.

## Get started

Review the [store privacy label guide](/guides/app-store-privacy-play-data-safety-feedback/) and deploy your own Worker from the [documentation](/docs/).
