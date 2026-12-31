<!-- Generated from README.md and scripts/readme/translations/de-DE.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="Ein Terminal: Das Menü von koder erstellt eine Next.js-App und fragt nach Framework, Name und Coding-Agenten. Dann fügt koder skills einen offiziellen Skill hinzu, und koder doctor bewertet die App." /></picture>
</p>
<!-- /readme:banner -->

<!-- readme:languages -->
<p align="center">
<a href="../../README.md">English</a> |
<a href="../ar/README.md">العربية</a> |
<a href="../pt-BR/README.md">Português (Brasil)</a> |
<a href="../zh-CN/README.md">简体中文</a> |
<a href="../zh-TW/README.md">繁體中文</a> |
<a href="../ja-JP/README.md">日本語</a> |
<a href="../ko-KR/README.md">한국어</a> |
<a href="../tr/README.md">Türkçe</a> |
<a href="../ru/README.md">Русский</a> |
<a href="../vi-VN/README.md">Tiếng Việt</a> |
<a href="../th/README.md">ไทย</a> |
<strong>Deutsch</strong> |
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
> Dies ist eine automatische Übersetzung. Maßgeblich ist die [README auf Englisch](../../README.md).
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder ist ein Kommandozeilenwerkzeug, das einem Repository die Dateien gibt, die Coding-Agenten brauchen, im Format jedes Agenten, und dir sagt, wenn diese Dateien nicht mehr funktionieren.</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="MIT-Lizenz" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="Version auf npm" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="Downloads von npm" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 oder neuer" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="Punktzahl dieses Repositorys in koder doctor" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Sterne auf GitHub" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Forks auf GitHub" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Mitwirkende auf GitHub" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Website von Koder SpA" /></a>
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

<p align="center"><a href="#install">Zur Installation ↓</a></p>

> [!IMPORTANT]
> **Nur offizielle Quellen.** Installiere koder aus dem npm-Paket [`koder-cli`](https://www.npmjs.com/package/koder-cli) oder von [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder). Kopien oder Spiegel an anderen Orten prüft niemand, und sie können Schadsoftware enthalten.

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>Dokumentation</strong></a><br />
<sub>Eine Anleitung für jeden Agenten</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>Mitwirken</strong></a><br />
<sub>Füge einen Agenten, ein Framework oder eine Regel hinzu</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>Community</strong></a><br />
<sub>Fragen und Ideen</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>Häufige Fehler und ihre Lösung</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## In 30 Sekunden starten

Es gibt nichts zu installieren. Gehe in ein Projekt und frage nach seiner Punktzahl:

```bash
npx koder-cli doctor
```

Sieh dir dann den Plan an und ergänze, was fehlt:

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

Oder starte ein neues Projekt mit dem offiziellen Generator seines Frameworks:

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

Um mehrere Agenten zu wählen, trenne ihre Ids nach `--agent` mit Kommas oder Leerzeichen.

Ein anderes Projekt, aixplain/koder, installiert ebenfalls einen Befehl namens `koder`. Wenn du beide hast, starte dieses Werkzeug mit `npx koder-cli`.

<details>
<summary><strong>Voraussetzungen</strong></summary>

koder braucht Node.js 22.20 oder neuer auf deinem Computer, **auch wenn das Projekt kein JavaScript ist**. Das Projekt selbst bekommt keine Dateien oder Abhängigkeiten von Node.js.

`koder new` braucht auch die Werkzeuge des gewählten Frameworks, und manche Generatoren verlangen ein neueres Node.js. Wenn ein Werkzeug fehlt, sagt koder dir, wo du es bekommst, und hält an. Es installiert nie eine Programmiersprache für dich.

</details>

## Vorher und nachher

Eine neue Next.js-App, direkt aus ihrem offiziellen Generator, und dieselbe App nach `npx koder-cli add`:

<!-- readme:scores -->
| | Punktzahl | Einstufung | Fehler | Warnungen |
|---|--:|---|--:|--:|
| Vorher | **65/100** | `Needs work` | 0 | 6 |
| Nachher | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

Das Banner spielt eine andere Sitzung ab, die eine App über das Menü erstellt, und der ganze Text ist echte Ausgabe von koder. In den Beispielen gibt es [weitere echte Ausgaben](../../examples/README.md).

## Was du bekommst

<!-- readme:counts -->
| Enthalten | Anzahl | Was es dir bringt |
|---|--:|---|
| Agenten | 16 | Anweisungen, Rollen, Workflows und MCP-Server im Format jedes Agenten |
| Frameworks | 22 | Der offizielle Generator, die Konventionen und die echten Befehle |
| Sprachen | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| Regeln von `koder doctor` | 41 | Jedes Problem sagt genau, was zu ändern ist |
| Offizielle Skills | 50 | Empfohlen für dein Framework und nur von dessen eigenen Autoren |
| Rollen | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| Workflows | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`** mit den echten Befehlen deines Projekts, seinen Konventionen, seinen Grenzen und dem Umgang mit nicht vertrauenswürdigen Inhalten. Agenten, die sie nicht von selbst lesen, werden so eingerichtet, dass sie sie laden.
- **MCP-Server**: Context7 für Dokumentation und der offizielle Server deines Frameworks, wenn es einen öffentlichen gibt.
- **`DESIGN.md`**, eine Vorlage für deine Designentscheidungen, in Frontend-Projekten.

Es sind einfache Dateien in deinem Repository. Du kannst sie alle lesen, bearbeiten und löschen.

## Befehle

| Befehl | Was er tut |
|---|---|
| `npx koder-cli` | Öffnet ein Menü, das den aktuellen Ordner ansieht und einen nächsten Schritt vorschlägt |
| `npx koder-cli new` | Erstellt ein Projekt mit dem offiziellen Generator und fügt dann das Harness hinzu |
| `npx koder-cli add` | Fügt das Harness zu einem bestehenden Projekt hinzu |
| `npx koder-cli skills` | Lässt dich die offiziellen Skills deines Frameworks auswählen |
| `npx koder-cli mcp` | Zeigt die offiziellen MCP-Server von Diensten und Frameworks und fügt die gewählten hinzu |
| `npx koder-cli doctor` | Bewertet von 0 bis 100, wie bereit ein Projekt für Agenten ist |

<details>
<summary><strong>Die Punktzahl in der CI oder als Badge nutzen</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

Der erste Befehl gibt den [vollständigen Bericht](../schemas.md) aus, der zweite schlägt unter 80 fehl, und der dritte speichert ein Badge für deine README. Die Punktzahl betrifft Agenten und beurteilt deinen Code nicht. Siehe [jede Regel und ihr Gewicht](../doctor.md).

</details>

## Agenten

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>Dokumentiert</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>Dokumentiert</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>Dokumentiert</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>Dokumentiert</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>Dokumentiert</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**Dokumentiert** heißt, dass die Pfade und Formate der Dateien der offiziellen Dokumentation des Agenten folgen, die in seiner Anleitung verlinkt ist. koder führt die Agenten nicht aus, und wir haben nicht getestet, wie sie sich mit diesen Dateien verhalten.

<details>
<summary><strong>Was koder für jeden Agenten schreibt</strong></summary>

<!-- readme:agent-table -->
| Agent | Id | Rollen | Workflow | Pfadregeln | MCP | Anleitung |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [Dokumentiert](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [Dokumentiert](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [Dokumentiert](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [Dokumentiert](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [Dokumentiert](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [Dokumentiert](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [Dokumentiert](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [Dokumentiert](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [Dokumentiert](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

Jeder andere Agent von [`npx skills`](https://github.com/vercel-labs/skills) bekommt `AGENTS.md` und die Skills.

- Die Rollen von Pi brauchen dessen offizielle Erweiterung für Subagenten.
- GitHub Copilot liest `AGENTS.md` in VS Code, in seiner CLI und in seinem Cloud-Agenten, aber nicht in den Chats von Visual Studio, JetBrains oder Xcode.
- Hermes Agent speichert seine MCP-Server in deinem Home-Ordner, den koder nie anfasst.
- Trae braucht einige Schalter in seinen Einstellungen. koder zeigt sie nach `koder add` an.

</details>

## Frameworks

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>Geprüft</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>Geprüft</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>Geprüft</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>Geprüft</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>Geprüft</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>Nur Dokumentation</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>Nur Dokumentation</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**Geprüft** heißt, dass ein Test ein Projekt mit dem offiziellen Generator erstellt und das Harness hinzufügt. **Nur Dokumentation** heißt, dass wir die offizielle Dokumentation geprüft haben, es aber keinen solchen Test gibt.

<details>
<summary><strong>Skills und MCP-Server jedes Frameworks</strong></summary>

<!-- readme:framework-table -->
| Framework | Id | `koder new` | Offizielle Skills | MCP |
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

koder installiert auch offizielle Skills zu den Werkzeugen, die ein JavaScript-Projekt angibt: [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills) mit TypeScript, [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli) mit Playwright und [`nuxt/ui`](https://github.com/nuxt/ui) mit Nuxt UI.

Für Next.js bietet koder auch Skills von Vercel an, dem Unternehmen, dem es gehört. Sie sind ausgeschaltet, bis du sie in `npx koder-cli skills` oder mit `--skills-from project,company,dependency` auswählst.

[Der Katalog der MCP-Server](../mcp.md) enthält die offiziellen Server von Diensten wie Supabase, GitHub, Stripe oder Figma. Füge sie mit `npx koder-cli mcp add` hinzu oder mit `--mcp` in `new` und `add`. koder fügt keinen von sich aus hinzu und fragt nie nach Schlüsseln: Dein Agent bittet dich um die Anmeldung.

Auch ohne unterstütztes Framework findet koder die echten Befehle von Projekten mit Node.js, Python, PHP, Ruby, Java, Kotlin, Dart, Swift, .NET und Go.

</details>

<sub>Logos sind Marken ihrer jeweiligen Inhaber und zeigen hier nur die Kompatibilität an. Siehe [die Quelle jedes Logos](../../assets/logos/SOURCES.md).</sub>

## Deine Dateien bleiben deine

- koder zeigt den Plan, bevor es schreibt, und ein zweiter Lauf ändert nichts.
- In Dateien, die dir gehören, ergänzt es einen markierten Block oder die fehlenden Schlüssel. Dein Text und deine Werte bleiben, wie sie sind.
- Wenn eine Datei schon mit anderem Inhalt existiert, fragt es nach. Ersetzte Dateien werden in `.koder/backup` gespeichert.

## Vergleich

[ECC](https://github.com/affaan-m/ECC) ist ein viel größeres Projekt mit einem anderen Ziel, und du kannst beide nutzen. Das stand im Dezember 2026 in seiner README:

| | koder | ECC |
|---|---|---|
| Hauptziel | Ein Repository für die Agenten eines Teams vorbereiten | Deinen Agenten ein vollständiges Arbeitssystem geben |
| Inhalt | Ein kleines Harness und die Skills, die jedes Framework veröffentlicht | Hunderte eigene Skills, Dutzende Agenten, Hooks, Regeln und Gedächtnis |
| Wo es liegt | Einfache Dateien im Repository | Plugins, dein Home-Ordner oder das Projekt, je nach Agent |
| Neue Projekte | Führt den offiziellen Generator des Frameworks aus | In seiner README nicht beschrieben |
| `doctor` | Bewertet, wie bereit das Repository für Agenten ist | Prüft die von ECC installierten Dateien und kann sie reparieren |

Wähle ECC, wenn du einen reichen Katalog, Hooks und Gedächtnis zwischen Sitzungen willst. Wähle koder, wenn du eine kleine Basis willst, die dein ganzes Team in Git teilt.

## Datenschutz

koder hat keine Telemetrie und stellt selbst keine Netzwerkanfragen. `new` und `add` führen nur den offiziellen Generator und `npx skills add` aus und zeigen jeden Befehl vorher an. Diese Werkzeuge haben eigene Richtlinien, und koder schaltet die Telemetrie von `npx skills` ab. `doctor` läuft auf deinem Computer und gibt nie Zugangsdaten aus.

## Mitwirken

Neue Agenten, Frameworks und Regeln helfen am meisten. Ein Agent oder ein Framework ist meistens eine einzige Datei. Beginne mit der [Anleitung zum Mitwirken](../../CONTRIBUTING.md) und dem [Verhaltenskodex](../../CODE_OF_CONDUCT.md). Um eine Schwachstelle zu melden, folge der [Sicherheitsrichtlinie](../../SECURITY.md).

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## Name und Zugehörigkeit

koder wird von Koder SpA entwickelt und gepflegt. Es steht in keiner Verbindung zu anderen Projekten oder Produkten namens Koder, einschließlich aixplain/koder und koder.ai, gehört nicht zu ihnen und wird nicht von ihnen unterstützt. Namen und Logos von Agenten, Frameworks und Werkzeugen gehören ihren jeweiligen Inhabern und werden nur gezeigt, um die Kompatibilität anzugeben.

## Lizenz

[MIT](../../LICENSE), von Koder SpA.
