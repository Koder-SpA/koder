---
description: How to write pages and components in this Ionic app
paths:
  - "src/**/*.tsx"
  - "src/**/*.vue"
  - "src/app/**/*.ts"
  - "src/app/**/*.html"
---

# Pages and components

- Every page starts with `IonPage` and puts its content in `IonContent`, or the transitions and the scroll break. In Angular, the page component already does the first part.
- Ionic keeps pages alive in the navigation stack. Refresh data in `ionViewWillEnter`, not only when the component mounts.
- Navigate with the Ionic router, so that the back button and the gestures work.
- Prefer Ionic components, which adapt to iOS and Android. Change them with their CSS variables and not with rules for their internal elements.
- Respect the safe areas with the `--ion-safe-area-*` variables, and check that the keyboard does not cover the focused field.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
- Every control needs an accessible label and a touch area of at least 44 points.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
