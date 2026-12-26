---
description: How to write pages, view models and services in this .NET MAUI app
paths:
  - "**/*.xaml"
  - "**/*.xaml.cs"
  - "**/*ViewModel.cs"
  - "**/*PageModel.cs"
  - "**/MauiProgram.cs"
---

# .NET MAUI

- Set `x:DataType` in every page and template, so that the compiler checks the bindings.
- Keep the code-behind to what only the view can do.
- Never block with `.Result` or `.Wait()`. Change the interface only from the main thread.
- Use `CollectionView` for lists, never inside a `ScrollView`, and `Grid` instead of nested stacks.
- Remove event handlers and messages when the page goes away, or it stays in memory.
- Take colors and sizes from `Resources/Styles`, for the light and the dark theme.
- Set `SemanticProperties` in every control without text, with a touch area of at least 44 units.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
