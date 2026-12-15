---
title: "Add Shake-to-Report Bug Capture to iOS, Android, Flutter & Expo"
description: "Add shake-to-report, floating bubble, screenshot markup, voice notes, and 30 s screen video to native, Flutter, and Expo apps with one MIT SDK."
topic: "Shake to Report"
sourceType: "hands-on"
platforms:
  - "iOS"
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK API reference"
    url: "https://github.com/FeedbackDuck/sdk/blob/v3.3.0/docs/API.md"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck Worker on GitHub"
    url: "https://github.com/FeedbackDuck/worker"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
related:
  - "mobile-feedback-to-github-issues"
  - "testflight-feedback-to-github-issues"
  - "shakebugs"
order: 4
---

Shake-to-report is the fastest way to capture a mobile bug while the broken screen is still open. Instead of building custom accelerometer listeners, screenshot markup canvases, and upload backends for each platform, Feedback Duck ships one open-source SDK family across iOS, Android, Flutter, and React Native / Expo backed by your own Cloudflare Worker.

## Three ways users can open the feedback sheet

Every Feedback Duck SDK supports the same three entry points, and you can combine them freely:

1. **Shake gesture (`shake`):** Defaults to `beta` (on in TestFlight and debug builds, off in store builds). Set to `on` to enable in all builds or `off` to disable.
2. **Floating bubble (`bubble`):** A draggable edge button that stays out of the way and hides itself automatically before taking a screenshot or recording a screen clip. Supports a bottom inset (`bubbleBottomInset`) so it never covers tab bars.
3. **Programmatic button (`FeedbackDuck.present()`):** Attach to a "Send feedback" row inside your Settings or Help screen. Programmatic calls open silently, while shake and bubble taps play a subtle optional quack sound (respecting silent switch and ringer mode).

## What the user sees after shaking the phone

1. **Instant clean screenshot:** The SDK captures the screen before presenting the form, with the floating bubble removed from the frame.
2. **Built-in markup tools:** Users can draw with a pen, highlight an area with a box, or hide sensitive information before sending. Marks burn directly into the JPEG image.
3. **Voice dictation or typing:** Users choose a category (`Bug`, `Idea`, or `Other`) and type a note, or tap the mic button for live on-device speech-to-text (when `fields.voice` is enabled on a private repo).
4. **Optional voice note and 30 s screen video:** On private repositories, opt-in toggles allow attaching the AAC `.m4a` voice recording or capturing up to 30 seconds of H.264 `.mp4` screen video (muted by default, or narrated when `fields.videoAudio = true`).
5. **Exact payload preview:** Before sending, users can inspect what will be submitted, including a clear warning banner when the target repository is public.

## Quick configuration across all four stacks

All four SDKs share the same `v3.3.0` conceptual config (`appId`, `appName`, `endpoint`, `bubble`, `shake`, `fields`, `types`, `sounds`, `strings`, `theme`):

| Platform | Package method | Root integration | Full guide |
| --- | --- | --- | --- |
| **iOS (Swift / SwiftUI)** | Swift Package Manager (`v3.3.0`) | `.feedbackDuck()` modifier or `attachOverlay()` for UIKit | [iOS SDK docs](/docs/ios/) |
| **Android (Kotlin / Compose)** | Git submodule + Gradle `includeBuild` | Compose root or host-less Views overlay | [Android SDK docs](/docs/android/) |
| **Flutter (`3.44+`)** | Git dependency (`path: flutter`, `ref: v3.3.0`) | `FeedbackDuck.configure(...)` auto-attaches native overlay | [Flutter SDK docs](/docs/flutter/) |
| **React Native / Expo (`SDK 58+`)** | Release tarball + Expo config plugin | `configure(...)` auto-attaches native overlay | [React Native SDK docs](/docs/react-native/) |

## Avoiding accidental shakes in production

Testers love shake-to-report, but everyday users jogging or riding a train can trigger it by mistake if you force it on globally. Follow these defaults:

- **Keep `shake` on `beta`:** Testers get shake-to-report automatically without shipping noisy popups to production users.
- **Expose a Settings toggle:** Read `FeedbackDuck.state` (`bubbleEnabled`, `shakeEnabled`, `hasWaitingDraft`) and wire toggles to `setShakeEnabled` and `setBubbleEnabled` so power users can opt in anytime.
- **Test offline resilience:** Turn off Wi-Fi and cellular data, shake, and send a report. Feedback Duck stores the draft locally and deletes it only after a `2xx` response from your Worker.

## Next steps

Deploy the [self-hosted Cloudflare Worker and D1 Dashboard](/docs/) once, then pick your platform guide: [iOS](/docs/ios/), [Android](/docs/android/), [Flutter](/docs/flutter/), or [React Native / Expo](/docs/react-native/).
