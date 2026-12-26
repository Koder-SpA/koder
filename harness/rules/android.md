---
description: How to write Compose screens and Kotlin code in this Android app
paths:
  - "**/src/main/**/*.kt"
  - "**/src/main/res/**"
  - "**/AndroidManifest.xml"
---

# Android

- Composables receive state and send events. Keep them free of side effects, and use `LaunchedEffect` or the `ViewModel` for the rest.
- Collect flows with `collectAsStateWithLifecycle`. Launch coroutines in `viewModelScope`, never in `GlobalScope`, and inject the dispatchers.
- Nothing slow runs on the main thread. A `ViewModel` never keeps a `Context` or a view.
- Lazy lists have a stable `key`. Measure performance in a release build, because the debug build is much slower.
- The app draws edge to edge, so apply the window insets. Keep the state after a rotation and after the system ends the process.
- Text comes from `strings.xml`, and colors and type from `MaterialTheme`.
- Give a `contentDescription` to every image or icon with a meaning, and a touch area of at least 48 dp to every control. Text grows with the settings of the system.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
