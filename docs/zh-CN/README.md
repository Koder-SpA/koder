<!-- Generated from README.md and scripts/readme/translations/zh-CN.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="终端：koder 的菜单创建一个 Next.js 应用，并询问框架、名称和编码代理。然后 koder skills 添加一个官方技能，koder doctor 为应用评分。" /></picture>
</p>
<!-- /readme:banner -->

<!-- readme:languages -->
<p align="center">
<a href="../../README.md">English</a> |
<a href="../ar/README.md">العربية</a> |
<a href="../pt-BR/README.md">Português (Brasil)</a> |
<strong>简体中文</strong> |
<a href="../zh-TW/README.md">繁體中文</a> |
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
> 这是自动翻译。请以[英文 README](../../README.md) 为准。
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder 是一个命令行工具，它按照每个智能体的格式，为仓库提供编码智能体所需的文件，并在这些文件失效时提醒你。</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="MIT 许可证" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 上的版本" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 下载量" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 或更高版本" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="本仓库在 koder doctor 中的分数" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 星标" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 复刻" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 贡献者" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Koder SpA 网站" /></a>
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

<p align="center"><a href="#install">跳到安装 ↓</a></p>

> [!IMPORTANT]
> **仅限官方来源。** 请从 npm 包 [`koder-cli`](https://www.npmjs.com/package/koder-cli) 或 [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder) 安装 koder。其他地方的副本或镜像没有人审查，可能包含恶意软件。

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>文档</strong></a><br />
<sub>每个智能体都有一份指南</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>参与贡献</strong></a><br />
<sub>添加智能体、框架或规则</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>社区</strong></a><br />
<sub>提问与想法</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>常见错误及解决方法</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## 30 秒上手

无需安装任何东西。进入一个项目，查看它的分数：

```bash
npx koder-cli doctor
```

然后查看计划，并补上缺少的内容：

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

或者用框架的官方生成器创建新项目：

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

要选择多个智能体，请在 `--agent` 后用逗号或空格分隔它们的 id。

另一个项目 aixplain/koder 也会安装名为 `koder` 的命令。如果你两者都有，请用 `npx koder-cli` 运行本工具。

<details>
<summary><strong>要求</strong></summary>

koder 需要你的电脑上有 Node.js 22.20 或更高版本，**即使项目不是 JavaScript 项目**。项目本身不会增加任何 Node.js 文件或依赖。

`koder new` 还需要你所选框架的工具，有些生成器要求更新的 Node.js。如果缺少工具，koder 会告诉你从哪里获取，然后停止。它绝不会替你安装编程语言。

</details>

## 之前与之后

一个由官方生成器刚创建的 Next.js 应用，以及运行 `npx koder-cli add` 之后的同一个应用：

<!-- readme:scores -->
| | 分数 | 等级 | 错误 | 警告 |
|---|--:|---|--:|--:|
| 之前 | **65/100** | `Needs work` | 0 | 6 |
| 之后 | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

横幅播放的是另一个过程：用菜单创建应用，其中所有文字都是 koder 的真实输出。示例中还有[更多真实输出](../../examples/README.md)。

## 你会得到什么

<!-- readme:counts -->
| 包含内容 | 数量 | 作用 |
|---|--:|---|
| 智能体 | 16 | 按各自格式编写的说明、角色、工作流和 MCP 服务器 |
| 框架 | 22 | 官方生成器、约定和真实命令 |
| 语言 | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| `koder doctor` 的规则 | 41 | 每个问题都会准确说明要改什么 |
| 官方技能 | 50 | 为你的框架推荐，且只来自框架作者本人 |
| 角色 | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| 工作流 | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`**，包含项目的真实命令、约定、限制以及如何处理不可信内容。默认不读取它的智能体会被配置为加载它。
- **MCP 服务器**：用于查阅文档的 Context7，以及你的框架的官方服务器（如果有公开的）。
- **`DESIGN.md`**，前端项目中用于记录设计决策的模板。

它们都是仓库中的普通文件。你可以阅读、编辑和删除所有文件。

## 命令

| 命令 | 作用 |
|---|---|
| `npx koder-cli` | 打开菜单，查看当前文件夹并建议下一步 |
| `npx koder-cli new` | 用官方生成器创建项目，然后添加 harness |
| `npx koder-cli add` | 为现有项目添加 harness |
| `npx koder-cli skills` | 让你选择框架的官方技能 |
| `npx koder-cli mcp` | 显示服务和框架的官方 MCP 服务器，并添加你选择的那些 |
| `npx koder-cli doctor` | 从 0 到 100 评估项目为智能体做好了多少准备 |

<details>
<summary><strong>在 CI 或徽章中使用分数</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

第一条命令输出[完整报告](../schemas.md)，第二条在低于 80 分时失败，第三条为你的 README 保存一个徽章。分数只针对智能体，不评判你的代码。请查看[每条规则及其权重](../doctor.md)。

</details>

## 智能体

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>依据文档</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>依据文档</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>依据文档</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>依据文档</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>依据文档</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**依据文档**表示文件路径和格式遵循该智能体的官方文档，其指南中附有链接。koder 不会运行这些智能体，我们也没有测试过它们使用这些文件时的实际行为。

<details>
<summary><strong>koder 为每个智能体写入的内容</strong></summary>

<!-- readme:agent-table -->
| 智能体 | Id | 角色 | 工作流 | 路径规则 | MCP | 指南 |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [依据文档](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [依据文档](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [依据文档](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [依据文档](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [依据文档](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [依据文档](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [依据文档](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [依据文档](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [依据文档](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

[`npx skills`](https://github.com/vercel-labs/skills) 支持的其他任何智能体都会得到 `AGENTS.md` 和技能。

- Pi 的角色需要其官方子智能体扩展。
- GitHub Copilot 在 VS Code、CLI 和云端智能体中会读取 `AGENTS.md`，但在 Visual Studio、JetBrains 或 Xcode 的聊天中不会读取。
- Hermes Agent 把 MCP 服务器保存在你的主文件夹中，koder 从不改动那里。
- Trae 需要在设置中打开几个开关。koder 会在 `koder add` 之后列出它们。

</details>

## 框架

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>已验证</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>已验证</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>已验证</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>已验证</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>已验证</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>仅查阅文档</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>仅查阅文档</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**已验证**表示有测试用官方生成器创建项目，并为其添加 harness。**仅查阅文档**表示我们核对了官方文档，但没有这样的测试。

<details>
<summary><strong>每个框架的技能和 MCP 服务器</strong></summary>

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

koder 还会为 JavaScript 项目声明的工具安装官方技能：使用 TypeScript 时安装 [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills)，使用 Playwright 时安装 [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli)，使用 Nuxt UI 时安装 [`nuxt/ui`](https://github.com/nuxt/ui)。

对于 Next.js，koder 还提供其所属公司 Vercel 的技能。在你通过 `npx koder-cli skills` 或 `--skills-from project,company,dependency` 选择之前，它们默认关闭。

[MCP 服务器目录](../mcp.md)收录了 Supabase、GitHub、Stripe、Figma 等服务的官方服务器。用 `npx koder-cli mcp add` 添加，或在 `new` 和 `add` 中使用 `--mcp`。koder 不会自行添加任何一个，也从不索要密钥：由你的智能体请你登录。

即使没有受支持的框架，koder 也能找到 Node.js、Python、PHP、Ruby、Java、Kotlin、Dart、Swift、.NET 和 Go 项目的真实命令。

</details>

<sub>徽标是其各自所有者的商标，仅用于表示兼容性。请查看[每个徽标的来源](../../assets/logos/SOURCES.md)。</sub>

## 你的文件始终属于你

- koder 在写入之前会显示计划，再次运行不会改变任何内容。
- 对于你自己的文件，它只添加带标记的区块或缺少的键。你的文字和值保持不变。
- 如果文件已存在且内容不同，它会询问你。被替换的文件保存在 `.koder/backup` 中。

## 对比

[ECC](https://github.com/affaan-m/ECC) 是一个规模大得多、目标不同的项目，两者可以同时使用。以下是其 README 在 2026 年 12 月的描述：

| | koder | ECC |
|---|---|---|
| 主要目标 | 让一个仓库为团队的智能体做好准备 | 为你的智能体提供一套完整的工作系统 |
| 内容 | 一个小型 harness，加上各框架发布的技能 | 数百个自有技能、数十个智能体、钩子、规则和记忆 |
| 存放位置 | 仓库中的普通文件 | 插件、你的主文件夹或项目，取决于智能体 |
| 新项目 | 运行框架的官方生成器 | 其 README 中没有说明 |
| `doctor` | 评估仓库为智能体做好了多少准备 | 检查 ECC 安装的文件，并可以修复它们 |

如果你想要丰富的目录、钩子和跨会话记忆，请选择 ECC。如果你想要整个团队在 Git 中共享的小型基础，请选择 koder。

## 隐私

koder 没有遥测，自身也不发出网络请求。`new` 和 `add` 只运行官方生成器和 `npx skills add`，并会先显示每条命令。这些工具有各自的政策，koder 会关闭 `npx skills` 的遥测。`doctor` 在你的电脑上运行，绝不输出凭据。

## 参与贡献

新的智能体、框架和规则是最好的帮助方式。一个智能体或框架通常只是一个文件。请从[贡献指南](../../CONTRIBUTING.md)和[行为准则](../../CODE_OF_CONDUCT.md)开始。要报告漏洞，请遵循[安全政策](../../SECURITY.md)。

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## 名称与关联声明

koder 由 Koder SpA 开发和维护。它与其他名为 Koder 的项目或产品（包括 aixplain/koder 和 koder.ai）没有隶属或关联关系，也未获得它们的认可。智能体、框架和工具的名称与徽标归其各自所有者所有，仅用于标明兼容性。

## 许可证

[MIT](../../LICENSE)，由 Koder SpA 提供。
