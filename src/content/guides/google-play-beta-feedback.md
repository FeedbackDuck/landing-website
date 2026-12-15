---
title: "Collect Google Play Beta and Internal Testing Bug Reports"
description: "Google Play has no tester feedback API. Add an open-source Kotlin and Compose SDK to capture Android beta screenshots, voice, and video as GitHub issues."
topic: "Google Play Beta"
sourceType: "hands-on"
platforms:
  - "Android"
  - "Flutter"
  - "React Native / Expo"
sources:
  - label: "Google Play Console: Set up open, closed, or internal testing"
    url: "https://support.google.com/googleplay/android-developer/answer/9845334"
    checkedOn: "2026-12-11"
  - label: "Google Play Developer API: Reply to Reviews"
    url: "https://developers.google.com/android-publisher/reply-to-reviews"
    checkedOn: "2026-12-11"
  - label: "Google Play Console Data safety requirements"
    url: "https://support.google.com/googleplay/android-developer/answer/10787469"
    checkedOn: "2026-12-11"
  - label: "Feedback Duck SDK on GitHub"
    url: "https://github.com/FeedbackDuck/sdk"
    checkedOn: "2026-12-11"
updatedAt: "2026-12-15"
related:
  - "testflight-feedback-to-github-issues"
  - "shake-to-report-ios-android"
  - "app-store-privacy-play-data-safety-feedback"
order: 3
---

Unlike Apple TestFlight, Google Play gives internal and closed testers no built-in screenshot-to-feedback sheet and exposes no tester feedback API. The [Google Play Developer Reviews API](https://developers.google.com/android-publisher/reply-to-reviews) covers public production reviews only. As a result, Android beta feedback usually scatters across chat apps, email threads, and undocumented phone screenshots. Feedback Duck puts an open-source Kotlin and Jetpack Compose bug reporter inside your Android app so every beta report opens a labeled GitHub issue.

## Why Android beta testing needs an in-app form

- **No Play Console feedback API:** Private beta feedback submitted through the Play Store listing sits in Play Console with no screenshot attachment and no webhook into GitHub.
- **Device fragmentation:** Knowing the exact Android API level, app versionName, versionCode, and locale immediately cuts back-and-forth with testers.
- **Flutter and SurfaceView screenshots:** Standard Android `View.draw` screenshot hacks return black rectangles on Flutter and `SurfaceView` screens. Feedback Duck uses Android `PixelCopy` with `SurfaceView` compositing so screenshots and screen videos capture what the user actually sees.

## Add the Android SDK (`minSdk 26`)

Feedback Duck's Android SDK ships as a pure AndroidX + Jetpack Compose library (with a host-less Views overlay for non-Compose activities) inside [FeedbackDuck/sdk](https://github.com/FeedbackDuck/sdk). Add it as a git submodule pinned to a release tag (`v3.3.0`) and wire `includeBuild` in Gradle:

```kotlin
// settings.gradle.kts
includeBuild("feedback-duck-sdk/android")

// app/build.gradle.kts
dependencies {
  implementation("com.eslamx.feedbackduck:sdk:3.3.0")
}
```

Initialize the SDK once in your `Application` class or main activity:

```kotlin
FeedbackDuck.configure(
  context = applicationContext,
  config = FeedbackDuckConfig(
    appId = "my-app-android",
    appName = "My App",
    endpoint = "https://example.com",
    bubble = FeedbackDuckTrigger.Beta,
    shake = FeedbackDuckTrigger.Beta,
  ),
)
```

Full Kotlin, Jetpack Compose, and Android Views overlay snippets live in the [Android SDK docs](/docs/android/). If you build cross-platform, the [Flutter SDK](/docs/flutter/) and [React Native / Expo SDK](/docs/react-native/) wrap this exact native Android implementation.

## Controlling triggers across internal, closed, and production builds

- **Debug builds (`Beta` default):** `FeedbackDuckTrigger.Beta` enables the floating bubble and shake trigger in debug builds automatically.
- **Internal and closed release builds:** Because Play internal testing uploads signed release APKs or AABs, pass `FeedbackDuckTrigger.On` for your internal flavor or let testers toggle shake from your Settings screen via `FeedbackDuck.setShakeEnabled(...)`.
- **Production builds:** Keep `shake` and `bubble` off by default and wire a "Send feedback" row in Settings to `FeedbackDuck.present()`.

## Screen video without `MediaProjection` prompts

Android's `MediaProjection` API forces a scary system "Start recording or casting?" dialog covering the entire phone screen and needs a foreground service type. Feedback Duck avoids `MediaProjection` entirely:

- **In-app `PixelCopy` + `MediaCodec` H.264:** Captures your app window at 10 fps (720 px short side, 1 Mbps, up to 30 s) with zero system screen-cast permissions and zero risk of recording notifications from other apps.
- **Optional microphone narration (`fields.videoAudio = true`):** Uses `AudioRecord` + AAC `MediaCodec` muxed into a second `MediaMuxer` track when your manifest declares `android.permission.RECORD_AUDIO`. If you keep `fields.videoAudio = false` (default), muted video needs zero permissions.
- **On-device voice input (`fields.voice = FeedbackDuckFieldMode.Optional`):** Uses Android 33+ on-device `SpeechRecognizer` for live dictation plus an optional `.m4a` voice note on private repositories.

## Checklist before promoting to Google Play production

1. Register your Android `appId` in the Dashboard (or import `apps.json`) and attach your GitHub, Linear, Jira, GitLab, or webhook channels.
2. Verify whether your repository is public or private (public repos automatically drop email, voice notes, and video).
3. Update your [Google Play Data safety form](/guides/app-store-privacy-play-data-safety-feedback/) to match the exact fields you enabled (`fields.voice`, `fields.video`, `fields.videoAudio`).
4. Confirm offline draft queueing works by toggling Airplane Mode, submitting a test report, and reconnecting.
