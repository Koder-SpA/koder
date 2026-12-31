<!-- Generated from README.md and scripts/readme/translations/ja-JP.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="ターミナル: koder のメニューが Next.js アプリを作成し、フレームワーク、名前、コーディングエージェントを尋ねます。続いて koder skills が公式スキルを追加し、koder doctor がアプリを採点します。" /></picture>
</p>
<!-- /readme:banner -->

<!-- readme:languages -->
<p align="center">
<a href="../../README.md">English</a> |
<a href="../ar/README.md">العربية</a> |
<a href="../pt-BR/README.md">Português (Brasil)</a> |
<a href="../zh-CN/README.md">简体中文</a> |
<a href="../zh-TW/README.md">繁體中文</a> |
<strong>日本語</strong> |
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
> これは自動翻訳です。正式な内容は[英語の README](../../README.md) を参照してください。
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder は、コーディングエージェントに必要なファイルを各エージェントの形式でリポジトリに追加し、それらのファイルが機能しなくなったときに知らせるコマンドラインツールです。</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="MIT ライセンス" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm のバージョン" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm のダウンロード数" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 以降" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="koder doctor によるこのリポジトリのスコア" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub のスター" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub のフォーク" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub のコントリビューター" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Koder SpA のウェブサイト" /></a>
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

<p align="center"><a href="#install">インストールへ ↓</a></p>

> [!IMPORTANT]
> **公式の入手元のみ。** koder は npm パッケージ [`koder-cli`](https://www.npmjs.com/package/koder-cli) または [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder) からインストールしてください。ほかの場所にあるコピーやミラーは誰も確認しておらず、マルウェアを含む可能性があります。

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>ドキュメント</strong></a><br />
<sub>エージェントごとのガイド</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>貢献する</strong></a><br />
<sub>エージェント、フレームワーク、ルールを追加する</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>コミュニティ</strong></a><br />
<sub>質問とアイデア</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>よくあるエラーと解決方法</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## 30 秒で始める

インストールは不要です。プロジェクトに移動して、スコアを確認します。

```bash
npx koder-cli doctor
```

次に計画を確認し、足りないものを追加します。

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

または、フレームワークの公式ジェネレーターで新しいプロジェクトを始めます。

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

複数のエージェントを選ぶには、`--agent` の後に id をカンマまたはスペースで区切って指定します。

別のプロジェクト aixplain/koder も `koder` という名前のコマンドをインストールします。両方を使っている場合、本ツールは `npx koder-cli` で実行してください。

<details>
<summary><strong>必要なもの</strong></summary>

**プロジェクトが JavaScript でない場合でも**、koder にはお使いのコンピューターに Node.js 22.20 以降が必要です。プロジェクト自体に Node.js のファイルや依存関係は追加されません。

`koder new` には、選んだフレームワークのツールも必要です。より新しい Node.js を求めるジェネレーターもあります。ツールが足りない場合、koder は入手先を伝えて停止します。言語を勝手にインストールすることはありません。

</details>

## 導入前と導入後

公式ジェネレーターで作成した直後の Next.js アプリと、`npx koder-cli add` を実行した後の同じアプリです。

<!-- readme:scores -->
| | スコア | 評価 | エラー | 警告 |
|---|--:|---|--:|--:|
| 導入前 | **65/100** | `Needs work` | 0 | 6 |
| 導入後 | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

バナーはメニューからアプリを作成する別のセッションを再生したもので、テキストはすべて koder の実際の出力です。[ほかの実際の出力](../../examples/README.md)も例にあります。

## 得られるもの

<!-- readme:counts -->
| 内容 | 数 | できること |
|---|--:|---|
| エージェント | 16 | それぞれの形式に合わせた指示、ロール、ワークフロー、MCP サーバー |
| フレームワーク | 22 | 公式ジェネレーター、規約、実際のコマンド |
| 言語 | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| `koder doctor` のルール | 41 | どの問題でも、何を変えればよいかを正確に示します |
| 公式スキル | 50 | フレームワークに合わせて推奨され、その作者が公開したものだけです |
| ロール | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| ワークフロー | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`**: プロジェクトの実際のコマンド、規約、制限、信頼できないコンテンツの扱い方をまとめたファイルです。標準で読み込まないエージェントには、読み込むように設定します。
- **MCP サーバー**: ドキュメント用の Context7 と、公開されている場合はフレームワークの公式サーバーです。
- **`DESIGN.md`**: フロントエンドのプロジェクトで設計の判断を記録するためのテンプレートです。

すべてリポジトリ内の普通のファイルです。どれも読み、編集し、削除できます。

## コマンド

| コマンド | 動作 |
|---|---|
| `npx koder-cli` | 現在のフォルダーを調べ、次にすることを提案するメニューを開きます |
| `npx koder-cli new` | 公式ジェネレーターでプロジェクトを作成し、ハーネスを追加します |
| `npx koder-cli add` | 既存のプロジェクトにハーネスを追加します |
| `npx koder-cli skills` | フレームワークの公式スキルを選べます |
| `npx koder-cli mcp` | サービスとフレームワークの公式 MCP サーバーを表示し、選んだものを追加します |
| `npx koder-cli doctor` | プロジェクトがエージェント向けにどれだけ準備できているかを 0 から 100 で採点します |

<details>
<summary><strong>スコアを CI やバッジで使う</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

1 つ目のコマンドは[完全なレポート](../schemas.md)を出力し、2 つ目は 80 未満で失敗し、3 つ目は README 用のバッジを保存します。スコアはエージェントに関するもので、コードの良し悪しは判断しません。[すべてのルールとその重み](../doctor.md)を参照してください。

</details>

## エージェント

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>文書に基づく</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>文書に基づく</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>文書に基づく</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>文書に基づく</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>文書に基づく</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**文書に基づく**は、ファイルのパスと形式が、各ガイドからリンクしているエージェントの公式ドキュメントに従っていることを意味します。koder はエージェントを実行しません。また、これらのファイルを使ったエージェントの実際の動作はテストしていません。

<details>
<summary><strong>koder が各エージェント用に書き込むもの</strong></summary>

<!-- readme:agent-table -->
| エージェント | Id | ロール | ワークフロー | パス別ルール | MCP | ガイド |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [文書に基づく](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [文書に基づく](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [文書に基づく](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [文書に基づく](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [文書に基づく](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [文書に基づく](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [文書に基づく](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [文書に基づく](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [文書に基づく](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

[`npx skills`](https://github.com/vercel-labs/skills) のほかのエージェントには、`AGENTS.md` とスキルが追加されます。

- Pi のロールには、公式のサブエージェント拡張機能が必要です。
- GitHub Copilot は VS Code、CLI、クラウドエージェントでは `AGENTS.md` を読み込みますが、Visual Studio、JetBrains、Xcode のチャットでは読み込みません。
- Hermes Agent は MCP サーバーをホームフォルダーに保存します。koder がそこに触れることはありません。
- Trae では、設定でいくつかの項目を有効にする必要があります。koder は `koder add` の後にそれらを表示します。

</details>

## フレームワーク

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>検証済み</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>検証済み</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>検証済み</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>検証済み</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>検証済み</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>文書のみ</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>文書のみ</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**検証済み**は、テストが公式ジェネレーターでプロジェクトを作成し、ハーネスを追加していることを意味します。**文書のみ**は、公式ドキュメントを確認したものの、そのようなテストがないことを意味します。

<details>
<summary><strong>各フレームワークのスキルと MCP サーバー</strong></summary>

<!-- readme:framework-table -->
| フレームワーク | Id | `koder new` | 公式スキル | MCP |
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

koder は、JavaScript プロジェクトが宣言しているツールの公式スキルもインストールします。TypeScript なら [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills)、Playwright なら [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli)、Nuxt UI なら [`nuxt/ui`](https://github.com/nuxt/ui) です。

Next.js では、koder は所有企業である Vercel のスキルも提供します。`npx koder-cli skills` または `--skills-from project,company,dependency` で選ぶまでは無効です。

[MCP サーバーのカタログ](../mcp.md)には、Supabase、GitHub、Stripe、Figma などのサービスの公式サーバーがあります。`npx koder-cli mcp add`、または `new` と `add` の `--mcp` で追加します。koder が自動で追加することはなく、キーを求めることもありません。サインインはエージェントが求めます。

対応フレームワークがなくても、koder は Node.js、Python、PHP、Ruby、Java、Kotlin、Dart、Swift、.NET、Go のプロジェクトの実際のコマンドを見つけます。

</details>

<sub>ロゴは各所有者の商標であり、互換性を示す目的でのみ使用しています。[各ロゴの出典](../../assets/logos/SOURCES.md)を参照してください。</sub>

## あなたのファイルはあなたのもの

- koder は書き込む前に計画を表示し、2 回目の実行では何も変わりません。
- あなたが所有するファイルには、目印付きのブロックか足りないキーだけを追加します。あなたの文章と値はそのまま残ります。
- ファイルが別の内容ですでに存在する場合は確認します。置き換えたファイルは `.koder/backup` に保存されます。

## 比較

[ECC](https://github.com/affaan-m/ECC) は目的の異なる、はるかに大きなプロジェクトで、両方を併用できます。2026 年 12 月時点の README の内容は次のとおりです。

| | koder | ECC |
|---|---|---|
| 主な目的 | 1 つのリポジトリをチームのエージェント向けに準備する | エージェントに完全な作業システムを与える |
| 内容 | 小さなハーネスと、各フレームワークが公開するスキル | 数百の独自スキル、数十のエージェント、フック、ルール、メモリ |
| 置き場所 | リポジトリ内の普通のファイル | エージェントに応じて、プラグイン、ホームフォルダー、またはプロジェクト |
| 新しいプロジェクト | フレームワークの公式ジェネレーターを実行する | README に記載なし |
| `doctor` | リポジトリがエージェント向けにどれだけ準備できているかを採点する | ECC がインストールしたファイルを確認し、修復できる |

豊富なカタログ、フック、セッションをまたぐメモリが必要なら ECC を選んでください。チーム全体が Git で共有する小さな土台が必要なら koder を選んでください。

## プライバシー

koder にテレメトリはなく、自らネットワークに接続することもありません。`new` と `add` が実行するのは公式ジェネレーターと `npx skills add` だけで、各コマンドを先に表示します。これらのツールには独自のポリシーがあり、koder は `npx skills` のテレメトリを無効にします。`doctor` はお使いのコンピューターで動作し、認証情報を出力することはありません。

## 貢献する

新しいエージェント、フレームワーク、ルールの追加が最も助けになります。エージェントやフレームワークは、たいてい 1 つのファイルです。[貢献ガイド](../../CONTRIBUTING.md)と[行動規範](../../CODE_OF_CONDUCT.md)から始めてください。脆弱性の報告は[セキュリティポリシー](../../SECURITY.md)に従ってください。

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## 名称と提携関係

koder は Koder SpA が開発し、保守しています。aixplain/koder や koder.ai を含む、Koder という名前の他のプロジェクトや製品とは、提携、推奨、その他いかなる関係もありません。エージェント、フレームワーク、ツールの名称とロゴは各所有者に帰属し、互換性を示す目的でのみ表示しています。

## ライセンス

[MIT](../../LICENSE)、Koder SpA。
