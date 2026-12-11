---
title: "App Store Privacy and Play Data Safety for In-App Feedback SDKs"
description: "Map in-app feedback text, screenshots, voice notes, and screen video to Apple App Privacy and Google Play Data Safety labels, with public-repo rules."
topic: "Store Privacy"
sourceType: "vendor-docs"
sourceNote: "Checked against Apple App Privacy Details, Google Play Data safety guidance, and Feedback Duck SDK v3.3.0 on 2026-12-11."
platforms:
  - "iOS"
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Apple App Privacy Details"
    url: "https://developer.apple.com/app-store/app-privacy-details/"
    checkedOn: "2026-12-11"
  - label: "Google Play Data safety form guide"
    url: "https://support.google.com/googleplay/android-developer/answer/10787469"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck privacy stance"
    url: "https://feedbackduck.eslamx.com/privacy/"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-11"
related:
  - "google-play-beta-feedback"
  - "testflight-feedback-to-github-issues"
  - "sentry-user-feedback"
order: 5
---

Adding any in-app feedback form triggers privacy questions on both App Store Connect and Google Play Console. Even when a tool has no analytics or ads, user-submitted bug text, screenshots, voice notes, and screen recordings still count as collected user data once they leave the device. This guide maps every shipped Feedback Duck feature (`v3.3.0`) to Apple App Privacy and Google Play Data safety disclosures.

## What Feedback Duck collects (and never collects)

Every submission from Feedback Duck is strictly user-initiated. When a user taps Send, the SDK transmits:

- **Always:** The feedback message, optional title, report type, and five minimal diagnostic strings (`platform`, `osVersion`, `appVersion`, `build`, `locale`).
- **Rate-limit token:** A random `installId` used only for Cloudflare rate limiting. The Worker never writes `installId` to GitHub issues and never logs it.
- **Optional (user-chosen):** An annotated screenshot, an optional contact email (private repos only), an optional `.m4a` voice note (private repos only), or a 30 s `.mp4` screen video (private repos only, muted by default).

Feedback Duck never collects advertising IDs, device hardware identifiers, precise location, crash logs, console logs, or behavioral analytics.

## Apple App Store Privacy label mapping

Per [Apple's App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/), declare only the data types your app configuration actually sends off-device:

| Feedback Duck feature | Apple App Privacy data type | Purpose and linkage |
| --- | --- | --- |
| Text report (`fields` default) | **Other User Content** | App Functionality, Not Linked to You, Not Used for Tracking |
| Screenshot attachment | **Photos or Videos** (or Other User Content) | App Functionality, Not Linked to You, Not Used for Tracking |
| Optional email (`private` repo only) | **Email Address** (Contact Info) | App Functionality (optional), Not Linked to You, Not Used for Tracking |
| On-device voice-to-text only | **None** (stays on device, text sent as Other User Content) | No Audio Data label if voice note upload stays off |
| Voice note (`fields.voice = optional` on private repo) | **Audio Data** | App Functionality (optional, user-initiated), Not Linked, No Tracking |
| Muted screen video (`fields.video = optional`, `fields.videoAudio = false`) | **Photos or Videos** | App Functionality (optional, user-initiated), Not Linked, No Tracking |
| Narrated screen video (`fields.videoAudio = true`) | **Photos or Videos** + **Audio Data** | App Functionality (optional, user-initiated), Not Linked, No Tracking |

> Note: Keeping `fields.videoAudio = false` (the default) lets you ship 30 s screen video with zero microphone permissions (`NSMicrophoneUsageDescription` not needed) and zero Apple **Audio Data** disclosure.

## Google Play Data safety form mapping

Per [Google Play's Data safety guide](https://support.google.com/googleplay/android-developer/answer/10787469), disclose off-device feedback data as **Collected**, **Optional** (user-initiated), **App functionality**, and **Encrypted in transit** (HTTPS to your Worker and R2):

| Feedback Duck feature | Google Play Data safety type | Notes |
| --- | --- | --- |
| Text report | **Other in-app messages** or **Other user-generated content** | Optional, user-initiated, App functionality |
| Screenshot attachment | **Photos** | Optional, user-initiated, auto-expires from R2 after 90 days |
| Optional email (`private` repo only) | **Email address** | Optional, user-initiated, dropped automatically on public repos |
| Muted screen video (`fields.video = optional`) | **Videos** | Optional, user-initiated, no `RECORD_AUDIO` permission needed |
| Voice note (`fields.voice = optional`) or narrated video (`fields.videoAudio = true`) | **Voice or sound recordings** | Optional, user-initiated, requires `android.permission.RECORD_AUDIO` |

Because your app sends reports to your own Cloudflare Worker and GitHub repository rather than an ad network or third-party data broker, you can review Google's "Shared with third parties" definition carefully for your own legal setup (service providers processing on your behalf under your privacy policy).

## Public vs private GitHub repository rules

Feedback Duck enforces stricter privacy automatically when a repository is public:

1. **Live visibility check:** On every request, the Worker verifies the target repository's `private` boolean directly with GitHub.
2. **Automatic stripping on public repos:** Email addresses, voice notes, and screen video are forced off and dropped server-side so personal data never lands on a public GitHub issue page.
3. **Explicit user notice:** Public-repo builds warn the user before sending that the report will be posted publicly on GitHub and offer a direct link to post with their own GitHub account instead.

## Required OS permission strings by feature

- **Text + screenshots + muted screen video:** Zero iOS `Info.plist` usage strings and zero Android runtime permissions.
- **Voice input (`fields.voice = optional`):** Add `NSMicrophoneUsageDescription` and `NSSpeechRecognitionUsageDescription` on iOS, and `android.permission.RECORD_AUDIO` on Android.
- **Narrated screen video (`fields.videoAudio = true`):** Add `NSMicrophoneUsageDescription` on iOS or `android.permission.RECORD_AUDIO` on Android. If denied, recording degrades cleanly to muted video.

## Keep your website `/privacy` page in sync

Before submitting an app update to App Store Review or Google Play, update your app's own privacy policy page to mention user-submitted feedback text, screenshots, optional email, and R2 media retention (90 days). See Feedback Duck's own [privacy page](/privacy/) and [SDK documentation](/docs/) for exact wording references.
