---
description: How to write screens and components in this React Native app
paths:
  - "App.tsx"
  - "src/**/*.tsx"
  - "app/**/*.tsx"
  - "components/**/*.tsx"
---

# Screens and components

- Long lists use `FlatList` or another virtualized list with a stable key, never `map` inside a `ScrollView`.
- Respect the safe areas and the keyboard, and check both iOS and Android. Put differences between platforms in `.ios.tsx` and `.android.tsx` files or in `Platform.select`.
- Compute values during render instead of syncing them with `useEffect`. Run animations outside the JavaScript thread.
- Measure performance in a release build. The development build is much slower.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
- Every control needs an `accessibilityLabel` and an `accessibilityRole`, and a touch area of at least 44 points. Text grows with the settings of the system.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
