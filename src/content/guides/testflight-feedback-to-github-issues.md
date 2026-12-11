---
title: "Route TestFlight Beta Feedback to GitHub Issues Automatically"
description: "Go beyond TestFlight screenshot silos. Auto-enable shake-to-report in iOS sandbox builds and send annotated screenshots, voice, and video to GitHub."
topic: "TestFlight Beta"
sourceType: "hands-on"
platforms:
  - "iOS"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Apple App Store Connect API: Beta Feedback Screenshot Submissions"
    url: "https://developer.apple.com/documentation/appstoreconnectapi/beta-feedback-screenshot-submissions"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck iOS SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck Worker on GitHub"
    url: "https://github.com/FeedbackDuck/worker"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-11"
related:
  - "google-play-beta-feedback"
  - "shake-to-report-ios-android"
  - "mobile-feedback-to-github-issues"
order: 2
---

TestFlight ships built-in screenshot feedback, yet most iOS developers still chase beta testers across WhatsApp, Slack, and email. Feedback stays trapped inside App Store Connect and Xcode Organizer, testers forget to take a screenshot first, and syncing submissions into GitHub Issues requires extra webhooks or brittle scripts. Feedback Duck turns any TestFlight build into a direct shake-to-report pipeline into GitHub Issues.

## Where native TestFlight feedback falls short

- **Siloed triage:** Apple stores beta feedback in App Store Connect and Xcode Organizer rather than your GitHub repository. Polling the [App Store Connect Beta Feedback API](https://developer.apple.com/documentation/appstoreconnectapi/beta-feedback-screenshot-submissions) still requires maintaining an extra sync worker or CI job.
- **No screen video or voice input:** Testers can attach a screenshot and typed note, but complex gesture or animation bugs are hard to explain in text alone.
- **Low submission volume:** Testers rarely remember to trigger a system screenshot and tap "Share Beta Feedback" unless an obvious in-app trigger invites them.
- **No cross-platform parity:** TestFlight feedback covers iOS only, leaving your Android beta testers on a separate workflow.

## Automatic TestFlight detection with `.beta` mode

In Feedback Duck's [iOS SDK](/docs/ios/), both `bubble` and `shake` default to `.beta`. The SDK inspects `AppTransaction.environment == .sandbox` and debug build flags automatically:

- **In TestFlight and Xcode debug builds:** Shake-to-report and the floating feedback bubble start ON automatically, so testers immediately see how to file a bug.
- **In App Store production builds:** Shake and the floating bubble start OFF automatically. Users can still open the form from a Settings button (`FeedbackDuck.present()`) or turn shake on manually if you expose a toggle.
- **User preference always wins:** Calling `FeedbackDuck.setBubbleEnabled(_:)` or `FeedbackDuck.setShakeEnabled(_:)` saves the tester's choice locally.

## SwiftUI setup in 10 lines

Add the Swift package from [FeedbackDuck/sdk](https://github.com/FeedbackDuck/sdk) in Xcode or `Package.swift`, call `configure` once at launch, and attach `.feedbackDuck()` to your root view:

```swift
import FeedbackDuck
import SwiftUI

@main
struct MyApp: App {
  init() {
    FeedbackDuck.configure(
      FeedbackDuckConfig(
        appId: "my-app-ios",
        appName: "My App",
        endpoint: URL(string: "https://example.com")!,
        bubble: .beta,
        shake: .beta
      )
    )
  }

  var body: some Scene {
    WindowGroup {
      ContentView().feedbackDuck()
    }
  }
}
```

For UIKit apps without a SwiftUI root, call `FeedbackDuck.attachOverlay()` once at launch instead of `.feedbackDuck()`. Flutter and React Native / Expo apps on iOS get the exact same native sheet and `.beta` detection through the [Flutter SDK](/docs/flutter/) and [React Native SDK](/docs/react-native/).

## Enable screen video and voice notes for private beta repos

For private repositories, you can opt in to richer capture in your `FeedbackDuckConfig`:

- **Screenshot markup (always on):** Captures the current screen cleanly before the form opens (the floating bubble hides itself first) with pen, box, and hide tools.
- **On-device voice input (`fields.voice = .optional`):** Uses iOS 26+ on-device `SpeechTranscriber` for live text dictation plus an optional AAC `.m4a` voice note toggle (up to 2 minutes, private repos only).
- **30 s ReplayKit screen video (`fields.video = .optional`):** Records up to 30 seconds of 720p H.264 `.mp4` video of your app windows only. Muted video requires zero microphone permissions.
- **Optional mic narration (`fields.videoAudio = true`):** Muxes mono AAC microphone audio into the ReplayKit `.mp4` clip when your `Info.plist` includes `NSMicrophoneUsageDescription`. If a tester denies mic access, recording falls back cleanly to muted video.

> Note: ReplayKit is unavailable on the iOS Simulator, so the "Record screen" button hides automatically on simulators. Always verify screen video on a physical iPhone or iPad.

## What lands in GitHub Issues

Each submission opens a labeled GitHub issue (`bug`, `enhancement`, or `feedback`, plus `from-app` and `platform:ios`) containing:

1. The sanitized bug description and optional contact email (private repos only).
2. Minimal diagnostics: platform, iOS version, app version, build number, and locale (never device IDs or console logs).
3. Direct links to the annotated screenshot, `Voice note (mm:ss)`, or `Screen video (mm:ss)` hosted in your own R2 bucket with 90-day auto-expiry.

## Next steps

Deploy the [self-hosted Cloudflare Worker](/docs/) once, add the [iOS SDK](/docs/ios/), and ship your next TestFlight build without chasing screenshots in chat.
