---
title: "Wiredash Alternative: Feedback Duck vs Wiredash for Flutter"
description: "Compare Wiredash and Feedback Duck for Flutter and native mobile feedback. Self-hosted Worker + D1 Dashboard and 5 channels vs hosted surveys."
competitor: "Wiredash"
competitorPlatforms: "Flutter (iOS, Android, Web, Desktop, IoT)"
competitorPricing: "Free (10K MAD, 1 seat) or 29 to 199 EUR/mo"
checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
sources:
  - label: "Wiredash pricing"
    url: "https://wiredash.com/pricing"
    checkedOn: "2026-12-11"
  - label: "Wiredash documentation"
    url: "https://docs.wiredash.com/"
    checkedOn: "2026-12-11"
  - label: "Wiredash package on pub.dev"
    url: "https://pub.dev/packages/wiredash"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
related:
  - "instabug-luciq"
  - "sentry-user-feedback"
  - "gleap"
relatedGuides:
  - "shake-to-report-ios-android"
  - "mobile-feedback-to-github-issues"
order: 5
---

Wiredash is one of the best-known in-app feedback packages in the Flutter ecosystem, combining screenshot feedback with promoter score (NPS) surveys and privacy-focused app analytics. Feedback Duck is an open-source, self-hosted alternative for Flutter and native mobile developers who want a built-in D1 triage Dashboard and multi-channel delivery (GitHub, Linear, Jira Cloud, GitLab, webhooks) on their own Cloudflare Worker rather than a paid SaaS console.

## Quick verdict

- **Choose Wiredash** if you build a Flutter app targeting web, desktop, or embedded platforms alongside mobile, want built-in NPS/CSAT surveys and analytics funnels, and prefer a zero-backend managed console.
- **Choose Feedback Duck** if you want an MIT-licensed, self-hosted D1 Dashboard and 5-channel relay across Flutter, native iOS, native Android, and React Native / Expo, with voice input, 30 s screen video, and no team-seat or device-tier limits.

## Side-by-side comparison

| Category | Feedback Duck (`v3.3.2` / Worker `v6.0.0`) | Wiredash |
| --- | --- | --- |
| Hosting and license | MIT open source, self-hosted Cloudflare Worker + D1 + R2 | Managed SaaS (optional on-premise on Business 199 EUR/mo) |
| Free tier (checked 2026-12-11) | $0 software license, runs on Cloudflare Free tier | Indie Free: up to 10K monthly active devices (default tier), 1 team member, 7-day analytics history |
| Paid plans (checked 2026-12-11) | Pay Cloudflare only above free limits | Growth 29 EUR/mo (up to 3 seats), Business 199 EUR/mo (up to 25 seats), scales with monthly active devices |
| Platform support | Flutter 3.44+ (iOS & Android), native iOS 17+, native Android, React Native / Expo | Pure Dart Flutter SDK (iOS, Android, Web, macOS, Windows, Linux, embedded) |
| Screenshot capture on Flutter Android | Native Android `PixelCopy` + `SurfaceView` compositor | Pure Flutter widget capture (pixel-perfect screenshots on Business tier) |
| Voice and screen video | On-device voice-to-text, optional AAC voice note, 30 s screen video + opt-in mic | Not built in (focuses on text, screenshots, and surveys) |
| Promoter score (NPS) and analytics | Not included | Core feature (surveys, custom events, funnel analysis) |
| Issue destination | Built-in D1 triage Dashboard + GitHub, Linear, Jira Cloud, GitLab, and HMAC webhooks | Wiredash Console (integrations start on Growth 29 EUR/mo) |

## Where Wiredash wins

Wiredash is purpose-built around Flutter's widget tree and product-feedback loops. Choose Wiredash when you need:

- **Web, desktop, and embedded Flutter support:** Because Wiredash renders in Dart inside Flutter, one package works on iOS, Android, web, macOS, Windows, Linux, and embedded screens. Feedback Duck's Flutter package wraps the native iOS and Android SDKs, so it targets mobile only.
- **Promoter score surveys and product analytics:** Wiredash includes automated CSAT/NPS prompts, custom events, and funnel analysis. Feedback Duck intentionally does no analytics or surveys.
- **Zero backend setup:** You wrap your `MaterialApp` in a `Wiredash` widget and paste a project ID. Feedback Duck requires deploying your own Cloudflare Worker and D1 database once.
- **Pure-Dart UI theming:** Because Wiredash draws inside Flutter, it can mirror custom Flutter shaders and non-platform themes seamlessly.

## Where Feedback Duck wins

For Flutter teams that want mobile bug reports in their own Dashboard and issue trackers (or teams maintaining a mix of Flutter, Swift, Kotlin, and Expo apps), Feedback Duck avoids SaaS tier limits and adds native capture capabilities:

- **Multi-channel integrations without upgrading to paid tiers:** On [wiredash.com/pricing](https://wiredash.com/pricing), the free Indie plan limits you to 1 team member and puts basic integrations behind Growth (29 EUR/month at 10K monthly active devices) and premium integrations plus on-premise hosting behind Business (199 EUR/month). Feedback Duck gives your whole team a self-hosted Dashboard plus GitHub, Linear, Jira Cloud, GitLab, and HMAC webhook delivery at $0.
- **Native screenshot compositing plus screen video:** Feedback Duck's Android `PixelCopy` compositor handles Flutter's `SurfaceView` cleanly so screenshots are never blank, and adds 30 s H.264 screen video plus on-device voice dictation and optional voice notes.
- **Works beyond Flutter:** If you also ship a native SwiftUI app, a Kotlin Compose app, or an Expo app, one Feedback Duck Worker manages every app and channel routing rule in one Dashboard.
- **Full data ownership:** Reports stay inside your own Cloudflare D1 database (with optional auto-purge), Worker logs stay off, and R2 media expires automatically after 90 days.

## Pricing breakdown (checked 2026-12-11)

Per [Wiredash's pricing page](https://wiredash.com/pricing) (at the default up to 10K monthly active devices tier, with yearly billing giving 2 months free):

- **Indie (Free):** 1 team member, unlimited analytics, feedback, and surveys, 7 days analytics history, 100k custom events/month.
- **Growth (29 EUR/month):** Up to 3 team members, 1 year analytics history, 5 million custom events/month, basic integrations, data export.
- **Business (199 EUR/month):** Up to 25 team members, 2 years analytics history, funnel analysis, premium integrations, pixel-perfect screenshots, optional on-premise deployment.

Feedback Duck is MIT-licensed with no device-count tiers, seat caps, or integration paywalls.

## Add Feedback Duck to Flutter

Deploy the [self-hosted Worker](/docs/) and follow the [Flutter SDK guide](/docs/flutter/) to install `feedback_duck` from GitHub.
