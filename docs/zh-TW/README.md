<!-- Generated from README.md and scripts/readme/translations/zh-TW.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="終端機：koder 的選單建立一個 Next.js 應用程式，並詢問框架、名稱和程式代理。接著 koder skills 加入一個官方技能，koder doctor 為應用程式評分。" /></picture>
</p>
<!-- /readme:banner -->

<!-- readme:languages -->
<p align="center">
<a href="../../README.md">English</a> |
<a href="../ar/README.md">العربية</a> |
<a href="../pt-BR/README.md">Português (Brasil)</a> |
<a href="../zh-CN/README.md">简体中文</a> |
<strong>繁體中文</strong> |
<a href="../ja-JP/README.md">日本語</a> |
<a href="../ko-KR/README.md">한국어</a> |
<a href="../tr/README.md">Türkçe</a> |
<a href="../ru/README.md">Русский</a> |
<a href="../vi-VN/README.md">Tiếng Việt</a> |
<a href="../th/README.md">ไทย</a> |
<a href="../de-DE/README.md">Deutsch</a> |
<a href="../es/README.md">Español</a> |
<a href="../uk-UA/README.md">Українська</a> |
<a href="../pl/README.md">Polski</a> |
<a href="../bn/README.md">বাংলা</a> |
<a href="../it-IT/README.md">Italiano</a> |
<a href="../fr-FR/README.md">Français</a>
</p>
<!-- /readme:languages -->

<!-- readme:notice -->
> [!NOTE]
> 這是自動翻譯。請以[英文 README](../../README.md) 為準。
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder 是一個命令列工具，它依照每個代理程式的格式，為儲存庫提供程式開發代理所需的檔案，並在這些檔案失效時提醒你。</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="MIT 授權條款" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 上的版本" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 下載次數" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 或更新版本" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="本儲存庫在 koder doctor 中的分數" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 星號" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 分支" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 貢獻者" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Koder SpA 網站" /></a>
</p>
<!-- /readme:badges -->

<!-- readme:pills -->
<p align="center">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/nextjs-dark.svg" /><img src="../../assets/pills/nextjs-light.svg" height="32" alt="Next.js" /></picture></a>
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/nestjs-dark.svg" /><img src="../../assets/pills/nestjs-light.svg" height="32" alt="NestJS" /></picture></a>
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/react-dark.svg" /><img src="../../assets/pills/react-light.svg" height="32" alt="React (Vite)" /></picture></a>
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/angular-dark.svg" /><img src="../../assets/pills/angular-light.svg" height="32" alt="Angular" /></picture></a>
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/nuxt-dark.svg" /><img src="../../assets/pills/nuxt-light.svg" height="32" alt="Nuxt" /></picture></a>
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/sveltekit-dark.svg" /><img src="../../assets/pills/sveltekit-light.svg" height="32" alt="SvelteKit" /></picture></a>
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/astro-dark.svg" /><img src="../../assets/pills/astro-light.svg" height="32" alt="Astro" /></picture></a>
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/expo-dark.svg" /><img src="../../assets/pills/expo-light.svg" height="32" alt="Expo (React Native)" /></picture></a>
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/django-dark.svg" /><img src="../../assets/pills/django-light.svg" height="32" alt="Django" /></picture></a>
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/fastapi-dark.svg" /><img src="../../assets/pills/fastapi-light.svg" height="32" alt="FastAPI" /></picture></a>
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/go-dark.svg" /><img src="../../assets/pills/go-light.svg" height="32" alt="Go" /></picture></a>
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/laravel-dark.svg" /><img src="../../assets/pills/laravel-light.svg" height="32" alt="Laravel" /></picture></a>
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/rails-dark.svg" /><img src="../../assets/pills/rails-light.svg" height="32" alt="Ruby on Rails" /></picture></a>
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/spring-boot-dark.svg" /><img src="../../assets/pills/spring-boot-light.svg" height="32" alt="Spring Boot" /></picture></a>
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/react-native-dark.svg" /><img src="../../assets/pills/react-native-light.svg" height="32" alt="React Native" /></picture></a>
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/flutter-dark.svg" /><img src="../../assets/pills/flutter-light.svg" height="32" alt="Flutter" /></picture></a>
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/ionic-capacitor-dark.svg" /><img src="../../assets/pills/ionic-capacitor-light.svg" height="32" alt="Ionic (Capacitor)" /></picture></a>
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/dotnet-maui-dark.svg" /><img src="../../assets/pills/dotnet-maui-light.svg" height="32" alt=".NET MAUI" /></picture></a>
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/android-kotlin-dark.svg" /><img src="../../assets/pills/android-kotlin-light.svg" height="32" alt="Android (Kotlin)" /></picture></a>
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/swift-package-dark.svg" /><img src="../../assets/pills/swift-package-light.svg" height="32" alt="Swift Package" /></picture></a>
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/kotlin-multiplatform-dark.svg" /><img src="../../assets/pills/kotlin-multiplatform-light.svg" height="32" alt="Kotlin Multiplatform" /></picture></a>
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/pills/swift-ios-dark.svg" /><img src="../../assets/pills/swift-ios-light.svg" height="32" alt="iOS (SwiftUI)" /></picture></a>
</p>
<!-- /readme:pills -->

<p align="center"><a href="#install">跳到安裝 ↓</a></p>

> [!IMPORTANT]
> **僅限官方來源。** 請從 npm 套件 [`koder-cli`](https://www.npmjs.com/package/koder-cli) 或 [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder) 安裝 koder。其他地方的副本或鏡像沒有人審查，可能含有惡意軟體。

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>文件</strong></a><br />
<sub>每個代理都有一份指南</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>參與貢獻</strong></a><br />
<sub>新增代理、框架或規則</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>社群</strong></a><br />
<sub>提問與想法</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>常見錯誤與解決方法</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## 30 秒開始使用

不需要安裝任何東西。進入一個專案，查看它的分數：

```bash
npx koder-cli doctor
```

接著查看計畫，並補上缺少的內容：

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

或者用框架的官方產生器建立新專案：

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

要選擇多個代理，請在 `--agent` 後用逗號或空格分隔它們的 id。

另一個專案 aixplain/koder 也會安裝名為 `koder` 的指令。如果你兩者都有，請用 `npx koder-cli` 執行本工具。

<details>
<summary><strong>需求</strong></summary>

koder 需要你的電腦上有 Node.js 22.20 或更新版本，**即使專案不是 JavaScript**。專案本身不會增加任何 Node.js 檔案或相依套件。

`koder new` 也需要你所選框架的工具，有些產生器要求更新的 Node.js。如果缺少工具，koder 會告訴你從哪裡取得，然後停止。它絕不會替你安裝程式語言。

</details>

## 之前與之後

一個由官方產生器剛建立的 Next.js 應用程式，以及執行 `npx koder-cli add` 之後的同一個應用程式：

<!-- readme:scores -->
| | 分數 | 等級 | 錯誤 | 警告 |
|---|--:|---|--:|--:|
| 之前 | **65/100** | `Needs work` | 0 | 6 |
| 之後 | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

橫幅播放的是另一個過程：用選單建立應用程式，其中所有文字都是 koder 的真實輸出。範例中還有[更多真實輸出](../../examples/README.md)。

## 你會得到什麼

<!-- readme:counts -->
| 包含內容 | 數量 | 用途 |
|---|--:|---|
| 代理 | 16 | 依各自格式撰寫的說明、角色、工作流程和 MCP 伺服器 |
| 框架 | 22 | 官方產生器、慣例和真實指令 |
| 語言 | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| `koder doctor` 的規則 | 41 | 每個問題都會準確說明要改什麼 |
| 官方技能 | 50 | 為你的框架推薦，而且只來自框架作者本人 |
| 角色 | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| 工作流程 | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`**，包含專案的真實指令、慣例、限制以及如何處理不可信任的內容。預設不讀取它的代理會被設定為載入它。
- **MCP 伺服器**：用於查閱文件的 Context7，以及你的框架的官方伺服器（如果有公開的）。
- **`DESIGN.md`**，前端專案中用於記錄設計決策的範本。

它們都是儲存庫中的一般檔案。你可以閱讀、編輯和刪除所有檔案。

## 指令

| 指令 | 用途 |
|---|---|
| `npx koder-cli` | 開啟選單，查看目前資料夾並建議下一步 |
| `npx koder-cli new` | 用官方產生器建立專案，然後加入 harness |
| `npx koder-cli add` | 為現有專案加入 harness |
| `npx koder-cli skills` | 讓你選擇框架的官方技能 |
| `npx koder-cli mcp` | 顯示服務與框架的官方 MCP 伺服器，並加入你選擇的項目 |
| `npx koder-cli doctor` | 從 0 到 100 評估專案為代理做好了多少準備 |

<details>
<summary><strong>在 CI 或徽章中使用分數</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

第一個指令輸出[完整報告](../schemas.md)，第二個在低於 80 分時失敗，第三個為你的 README 儲存一個徽章。分數只針對代理，不評判你的程式碼。請查看[每條規則及其權重](../doctor.md)。

</details>

## 代理

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>依據文件</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>依據文件</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>依據文件</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>依據文件</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>依據文件</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**依據文件**表示檔案路徑和格式遵循該代理的官方文件，其指南中附有連結。koder 不會執行這些代理，我們也沒有測試過它們使用這些檔案時的實際行為。

<details>
<summary><strong>koder 為每個代理寫入的內容</strong></summary>

<!-- readme:agent-table -->
| 代理 | Id | 角色 | 工作流程 | 路徑規則 | MCP | 指南 |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [依據文件](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [依據文件](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [依據文件](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [依據文件](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [依據文件](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [依據文件](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [依據文件](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [依據文件](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [依據文件](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

[`npx skills`](https://github.com/vercel-labs/skills) 支援的其他任何代理都會得到 `AGENTS.md` 和技能。

- Pi 的角色需要其官方子代理擴充功能。
- GitHub Copilot 在 VS Code、CLI 和雲端代理程式中會讀取 `AGENTS.md`，但在 Visual Studio、JetBrains 或 Xcode 的聊天中不會讀取。
- Hermes Agent 把 MCP 伺服器儲存在你的家目錄中，koder 從不更動那裡。
- Trae 需要在設定中開啟幾個開關。koder 會在 `koder add` 之後列出它們。

</details>

## 框架

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>已驗證</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>已驗證</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>已驗證</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>已驗證</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>已驗證</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>僅查閱文件</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>僅查閱文件</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**已驗證**表示有測試用官方產生器建立專案，並為其加入 harness。**僅查閱文件**表示我們核對了官方文件，但沒有這樣的測試。

<details>
<summary><strong>每個框架的技能和 MCP 伺服器</strong></summary>

<!-- readme:framework-table -->
| 框架 | Id | `koder new` | 官方技能 | MCP |
|---|---|:-:|---|---|
| Next.js | `nextjs` | ✓ | [`vercel/next.js`](https://github.com/vercel/next.js) | `next-devtools` |
| NestJS | `nestjs` | ✓ | [`nestjs/agent-skills`](https://github.com/nestjs/agent-skills) |  |
| React (Vite) | `react` | ✓ |  |  |
| Angular | `angular` | ✓ | [`angular/skills`](https://github.com/angular/skills) | `angular-cli` |
| Nuxt | `nuxt` | ✓ |  | `nuxt` |
| SvelteKit | `sveltekit` | ✓ | [`sveltejs/ai-tools`](https://github.com/sveltejs/ai-tools) | `svelte` |
| Astro | `astro` | ✓ |  | `astro-docs` |
| Expo (React Native) | `expo` | ✓ | [`expo/skills`](https://github.com/expo/skills) |  |
| Django | `django` | ✓ |  |  |
| FastAPI | `fastapi` | ✓ | [`fastapi/fastapi`](https://github.com/fastapi/fastapi) |  |
| Go | `go` | ✓ |  |  |
| Laravel | `laravel` | ✓ | [`laravel/boost`](https://github.com/laravel/boost) | `laravel-docs` |
| Ruby on Rails | `rails` | ✓ |  |  |
| Spring Boot | `spring-boot` | ✓ |  |  |
| React Native | `react-native` | ✓ |  |  |
| Flutter | `flutter` | ✓ | [`flutter/agent-plugins`](https://github.com/flutter/agent-plugins) | `dart` |
| Ionic (Capacitor) | `ionic-capacitor` | ✓ |  |  |
| .NET MAUI | `dotnet-maui` | ✓ | [`dotnet/skills`](https://github.com/dotnet/skills) | `microsoft-learn` |
| Android (Kotlin) | `android-kotlin` | ✓ | [`android/skills`](https://github.com/android/skills) | `kotlinlang` |
| Swift Package | `swift-package` | ✓ |  |  |
| Kotlin Multiplatform | `kotlin-multiplatform` |  | [`Kotlin/kotlin-agent-skills`](https://github.com/Kotlin/kotlin-agent-skills) | `kotlinlang`, `klibs` |
| iOS (SwiftUI) | `swift-ios` |  |  |  |
<!-- /readme:framework-table -->

koder 也會為 JavaScript 專案宣告的工具安裝官方技能：使用 TypeScript 時安裝 [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills)，使用 Playwright 時安裝 [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli)，使用 Nuxt UI 時安裝 [`nuxt/ui`](https://github.com/nuxt/ui)。

對於 Next.js，koder 也提供其所屬公司 Vercel 的技能。在你透過 `npx koder-cli skills` 或 `--skills-from project,company,dependency` 選擇之前，它們預設關閉。

[MCP 伺服器目錄](../mcp.md)收錄了 Supabase、GitHub、Stripe、Figma 等服務的官方伺服器。用 `npx koder-cli mcp add` 加入，或在 `new` 和 `add` 中使用 `--mcp`。koder 不會自行加入任何一個，也從不索取金鑰：由你的代理請你登入。

即使沒有支援的框架，koder 也能找到 Node.js、Python、PHP、Ruby、Java、Kotlin、Dart、Swift、.NET 和 Go 專案的真實指令。

</details>

<sub>標誌是其各自擁有者的商標，僅用於表示相容性。請查看[每個標誌的來源](../../assets/logos/SOURCES.md)。</sub>

## 你的檔案始終屬於你

- koder 在寫入之前會顯示計畫，再次執行不會改變任何內容。
- 對於你自己的檔案，它只加入有標記的區塊或缺少的鍵。你的文字和值保持不變。
- 如果檔案已存在且內容不同，它會詢問你。被取代的檔案儲存在 `.koder/backup` 中。

## 比較

[ECC](https://github.com/affaan-m/ECC) 是一個規模大得多、目標不同的專案，兩者可以同時使用。以下是其 README 在 2026 年 12 月的描述：

| | koder | ECC |
|---|---|---|
| 主要目標 | 讓一個儲存庫為團隊的代理做好準備 | 為你的代理提供一套完整的工作系統 |
| 內容 | 一個小型 harness，加上各框架發布的技能 | 數百個自有技能、數十個代理、hook、規則和記憶 |
| 存放位置 | 儲存庫中的一般檔案 | 外掛程式、你的家目錄或專案，視代理而定 |
| 新專案 | 執行框架的官方產生器 | 其 README 中沒有說明 |
| `doctor` | 評估儲存庫為代理做好了多少準備 | 檢查 ECC 安裝的檔案，並可以修復它們 |

如果你想要豐富的目錄、hook 和跨工作階段記憶，請選擇 ECC。如果你想要整個團隊在 Git 中共用的小型基礎，請選擇 koder。

## 隱私

koder 沒有遙測，本身也不發出網路請求。`new` 和 `add` 只執行官方產生器和 `npx skills add`，並會先顯示每個指令。這些工具有各自的政策，koder 會關閉 `npx skills` 的遙測。`doctor` 在你的電腦上執行，絕不輸出憑證。

## 參與貢獻

新的代理、框架和規則是最好的協助方式。一個代理或框架通常只是一個檔案。請從[貢獻指南](../../CONTRIBUTING.md)和[行為準則](../../CODE_OF_CONDUCT.md)開始。要回報漏洞，請遵循[安全政策](../../SECURITY.md)。

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## 名稱與關聯聲明

koder 由 Koder SpA 開發和維護。它與其他名為 Koder 的專案或產品（包括 aixplain/koder 和 koder.ai）沒有隸屬或關聯關係，也未獲得它們的認可。代理、框架和工具的名稱與標誌歸其各自擁有者所有，僅用於標明相容性。

## 授權條款

[MIT](../../LICENSE)，由 Koder SpA 提供。
