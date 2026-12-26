---
description: How to write screens and components in this Expo app
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "src/**/*.tsx"
---

# Screens and components

- Only routes and layouts live in the `app` folder of Expo Router. Components, hooks and helpers live outside it.
- Long lists use a virtualized list with a stable key, never `map` inside a `ScrollView`.
- Respect the safe areas and the keyboard, and check both iOS and Android. Put differences between platforms in `.ios.tsx` and `.android.tsx` files or in `Platform.select`.
- Compute values during render instead of syncing them with `useEffect`. Run animations outside the JavaScript thread.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
- Every control needs an accessible label and role, and a touch area of at least 44 points.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
