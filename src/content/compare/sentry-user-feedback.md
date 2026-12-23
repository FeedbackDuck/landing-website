---
title: "Sentry User Feedback vs Feedback Duck for Mobile Bug Reports"
description: "Compare Sentry User Feedback and Feedback Duck on iOS, Android, Flutter, and React Native. Lightweight Worker + D1 Dashboard vs full error suite."
competitor: "Sentry User Feedback"
competitorPlatforms: "iOS, Android, React Native, Flutter, Web, Unity"
competitorPricing: "Free (1 seat) or $29 to $89+/mo + PAYG"
checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
sources:
  - label: "Sentry pricing"
    url: "https://sentry.io/pricing/"
    checkedOn: "2026-12-11"
  - label: "Sentry User Feedback documentation"
    url: "https://docs.sentry.io/product/user-feedback/"
    checkedOn: "2026-12-11"
  - label: "Cloudflare R2 pricing"
    url: "https://developers.cloudflare.com/r2/pricing/"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
related:
  - "instabug-luciq"
  - "shakebugs"
  - "wiredash"
relatedGuides:
  - "mobile-feedback-to-github-issues"
  - "app-store-privacy-play-data-safety-feedback"
order: 3
---

Sentry is the industry standard for crash reporting and error monitoring, and its User Feedback widget lets teams collect bug notes right next to stack traces. Feedback Duck solves a narrower problem: giving mobile users a rich capture UI (annotated screenshots, voice input, and 30 s screen video) backed by a single Cloudflare Worker with a built-in D1 triage Dashboard and multi-channel delivery (GitHub, Linear, Jira Cloud, GitLab, webhooks).

## Quick verdict

- **Choose Sentry User Feedback** if you already run Sentry in your mobile app and want feedback linked directly to unhandled crashes, stack traces, breadcrumbs, and session replays.
- **Choose Feedback Duck** if you want rich mobile capture (markup, voice, screen video), a self-hosted triage Dashboard with GitHub/Linear/Jira/GitLab sync without paying for Sentry Team ($29/mo), or a lightweight stack without running Docker, Postgres, ClickHouse, and Kafka.

## Side-by-side comparison

| Category | Feedback Duck (`v3.3.2` / Worker `v6.0.0`) | Sentry User Feedback |
| --- | --- | --- |
| Core job | In-app user feedback with D1 triage Dashboard + 5-channel fan-out | Error monitoring, tracing, replays, plus user feedback widget |
| Self-hosting footprint | One Cloudflare Worker + serverless D1 + optional R2 bucket | Multi-container stack (Postgres, Redis, ClickHouse, Kafka, Relay) |
| Cloud pricing (checked 2026-12-11) | $0 software license, Cloudflare Free tier | Developer Free (1 seat), Team $29/mo, Business $89/mo, plus PAYG usage |
| Mobile platforms | iOS 17+, Android minSdk 26, Flutter 3.44+, React Native / Expo | iOS, Android, React Native, Flutter, Web, Unity |
| Screenshot annotation | Built-in pen, box, and hide markup tools | Screenshot attachment (see Sentry docs for current mobile capture options) |
| Voice and screen video | On-device speech-to-text, optional AAC voice note, 30 s screen video + opt-in mic | Session Replay (50/mo included, PAYG from $0.00375/replay) |
| Crash and stack trace link | Not included | Core strength: ties feedback directly to error events |
| Issue tracker sync | Built-in GitHub, Linear, Jira Cloud, GitLab, and HMAC webhooks at $0 | Available via third-party integration (Team plan and up) |

## Where Sentry User Feedback wins

Sentry does far more than collect user forms. Choose Sentry when your workflow depends on:

- **Crash-linked feedback:** Sentry can open a feedback prompt right after an unhandled crash and link the user's message to the exact stack trace, release, and breadcrumbs.
- **Session Replay and tracing:** Sentry pairs user feedback with automated Session Replays, performance spans, and application logs inside one debugging view.
- **Web and desktop coverage:** Sentry's User Feedback widget works natively across web frameworks and Unity in addition to mobile.
- **Team-wide observability:** If your org already pays for Sentry Team or Business, turning on User Feedback requires zero extra infrastructure.

## Where Feedback Duck wins

Many indie and privacy-focused apps rely on Apple Xcode Organizer and Google Play Console for crash logs and do not want to embed a full telemetry SDK just to collect user bug reports. Feedback Duck fits better when you care about:

- **Serverless self-hosting:** Self-hosting Sentry requires maintaining a heavy multi-service container stack (Postgres, Redis, ClickHouse, Kafka, Relay). Self-hosting Feedback Duck is one Cloudflare Worker with serverless D1 and Workers Static Assets, with zero servers to patch.
- **Rich human-friendly capture:** Non-technical beta testers often explain UI bugs faster by drawing a red box on a screenshot, speaking into the mic, or recording up to a 30-second clip than by typing text. Feedback Duck builds all three directly into its native iOS and Android UI.
- **No 1-seat free cap or integration paywall:** On [sentry.io/pricing](https://sentry.io/pricing/), the free Developer plan is restricted to 1 user and does not include third-party integrations like GitHub or Jira sync. Team starts at $29/month (unlimited seats) with 50 included session replays and pay-as-you-go charges beyond baseline quotas. Feedback Duck gives your whole team a triage Dashboard and sync to GitHub, Linear, Jira Cloud, GitLab, and webhooks at $0.
- **Using both together:** Feedback Duck and Sentry do not conflict. Some teams keep Sentry for crash telemetry and use Feedback Duck when they want shake-to-report, markup, voice notes, or screen video routed into their Dashboard and issue trackers.

## Pricing breakdown (checked 2026-12-11)

Per [Sentry's pricing page](https://sentry.io/pricing/):

- **Developer (Free):** 1 user, 5,000 errors, 5M spans, 50 session replays, 5 GB logs, 1 GB attachments. No overages allowed.
- **Team ($29/month):** Unlimited users, third-party integrations (GitHub, Jira, Slack), 50,000 errors, 5M spans, 50 session replays, 5 GB logs, 1 GB attachments, plus pay-as-you-go overages (from $0.000363/error and $0.00375/replay).
- **Business ($89/month):** 90-day lookback, SAML + SCIM, unlimited metric alerts.
- **Enterprise:** Custom pricing.

Feedback Duck carries no seat limits or usage meters. You run your own Worker on Cloudflare and store media in your own R2 bucket with automatic 90-day expiry.

## Next steps

Read the [Worker self-hosting guide](/docs/) or explore the [iOS](/docs/ios/), [Android](/docs/android/), [Flutter](/docs/flutter/), and [React Native / Expo](/docs/react-native/) SDK docs.
