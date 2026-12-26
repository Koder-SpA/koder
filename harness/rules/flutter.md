---
description: How to write widgets and Dart code in this Flutter app
paths:
  - "lib/**/*.dart"
  - "packages/**/*.dart"
---

# Flutter

- Build small widgets as classes, with `const` constructors when possible, instead of methods that return widgets.
- Keep `build` free of side effects and slow work. Move heavy work to another isolate.
- Dispose every controller, focus node and stream subscription. After an `await`, check `mounted` before using the `BuildContext`.
- Long lists use `ListView.builder` or slivers.
- Take colors and text styles from `Theme.of(context)`. Layouts adapt to the space they have, respect `SafeArea` and accept larger text.
- Give a `Semantics` label to every control without text, and a touch area of at least 48 logical pixels.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
- Do not silence the analyzer with `// ignore` or `!`. Fix the cause.
