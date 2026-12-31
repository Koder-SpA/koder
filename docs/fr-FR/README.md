<!-- Generated from README.md and scripts/readme/translations/fr-FR.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="Un terminal : le menu de koder crée une application Next.js et demande le framework, le nom et les agents de code. Ensuite, koder skills ajoute un skill officiel et koder doctor note l'application." /></picture>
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
<a href="../de-DE/README.md">Deutsch</a> |
<a href="../es/README.md">Español</a> |
<a href="../uk-UA/README.md">Українська</a> |
<a href="../pl/README.md">Polski</a> |
<a href="../bn/README.md">বাংলা</a> |
<a href="../it-IT/README.md">Italiano</a> |
<strong>Français</strong>
</p>
<!-- /readme:languages -->

<!-- readme:notice -->
> [!NOTE]
> Ceci est une traduction automatique. Le [README en anglais](../../README.md) fait référence.
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder est un outil en ligne de commande qui donne à un dépôt les fichiers dont les agents de programmation ont besoin, au format de chaque agent, et vous prévient quand ces fichiers cessent de fonctionner.</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="Licence MIT" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="Version sur npm" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="Téléchargements depuis npm" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 ou plus récent" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="Note de ce dépôt dans koder doctor" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Étoiles sur GitHub" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Forks sur GitHub" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="Contributeurs sur GitHub" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Site web de Koder SpA" /></a>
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

<p align="center"><a href="#install">Aller à l'installation ↓</a></p>

> [!IMPORTANT]
> **Sources officielles uniquement.** Installez koder depuis le paquet npm [`koder-cli`](https://www.npmjs.com/package/koder-cli) ou depuis [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder). Personne ne vérifie les copies ou les miroirs publiés ailleurs, et ils peuvent contenir des logiciels malveillants.

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>Documentation</strong></a><br />
<sub>Un guide pour chaque agent</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>Contribuer</strong></a><br />
<sub>Ajoutez un agent, un framework ou une règle</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>Communauté</strong></a><br />
<sub>Questions et idées</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>Les erreurs courantes et leurs solutions</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## Démarrer en 30 secondes

Il n'y a rien à installer. Allez dans un projet et demandez sa note :

```bash
npx koder-cli doctor
```

Regardez ensuite le plan, puis ajoutez ce qui manque :

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

Ou créez un nouveau projet avec le générateur officiel de son framework :

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

Pour choisir plusieurs agents, séparez leurs ids par des virgules ou des espaces après `--agent`.

Un autre projet, aixplain/koder, installe aussi une commande nommée `koder`. Si vous avez les deux, utilisez `npx koder-cli` pour lancer celui-ci.

<details>
<summary><strong>Prérequis</strong></summary>

koder a besoin de Node.js 22.20 ou plus récent sur votre ordinateur, **même quand le projet n'est pas en JavaScript**. Le projet lui-même ne reçoit ni fichiers ni dépendances Node.js.

`koder new` a aussi besoin des outils du framework que vous choisissez, et certains générateurs demandent un Node.js plus récent. S'il manque un outil, koder vous dit où le trouver et s'arrête. Il n'installe jamais un langage à votre place.

</details>

## Avant et après

Une nouvelle application Next.js, telle que la crée son générateur officiel, et la même application après `npx koder-cli add` :

<!-- readme:scores -->
| | Note | Mention | Erreurs | Avertissements |
|---|--:|---|--:|--:|
| Avant | **65/100** | `Needs work` | 0 | 6 |
| Après | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

La bannière rejoue une autre session, qui crée une application avec le menu, et tout son texte est une vraie sortie de koder. Il y a [d'autres sorties réelles](../../examples/README.md) dans les exemples.

## Ce que vous obtenez

<!-- readme:counts -->
| Inclus | Nombre | Ce que cela vous apporte |
|---|--:|---|
| Agents | 16 | Instructions, rôles, workflows et serveurs MCP au format de chacun |
| Frameworks | 22 | Son générateur officiel, ses conventions et ses vraies commandes |
| Langages | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| Règles de `koder doctor` | 41 | Chaque problème dit exactement quoi changer |
| Skills officiels | 50 | Recommandés pour votre framework, et seulement par ses propres auteurs |
| Rôles | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| Workflows | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`** avec les vraies commandes de votre projet, ses conventions, ses limites et la façon de traiter les contenus non fiables. Les agents qui ne le lisent pas par défaut sont configurés pour le charger.
- **Serveurs MCP** : Context7 pour la documentation, et le serveur officiel de votre framework quand il en a un public.
- **`DESIGN.md`**, un modèle pour vos décisions de design, dans les projets frontend.

Ce sont de simples fichiers dans votre dépôt. Vous pouvez tous les lire, les modifier et les supprimer.

## Commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npx koder-cli` | Ouvre un menu qui regarde le dossier actuel et suggère quoi faire |
| `npx koder-cli new` | Crée un projet avec le générateur officiel, puis ajoute le harness |
| `npx koder-cli add` | Ajoute le harness à un projet existant |
| `npx koder-cli skills` | Vous laisse choisir les skills officiels de votre framework |
| `npx koder-cli mcp` | Affiche les serveurs MCP officiels de services et de frameworks, et ajoute ceux que vous choisissez |
| `npx koder-cli doctor` | Note de 0 à 100 si un projet est prêt pour les agents |

<details>
<summary><strong>Utiliser la note en CI ou dans un badge</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

La première commande affiche le [rapport complet](../schemas.md), la deuxième échoue en dessous de 80 et la troisième enregistre un badge pour votre README. La note concerne les agents et ne juge pas votre code. Voir [chaque règle et son poids](../doctor.md).

</details>

## Agents

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>Documenté</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>Documenté</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>Documenté</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>Documenté</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>Documenté</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**Documenté** signifie que les chemins et les formats des fichiers suivent la documentation officielle de l'agent, dont le lien figure dans son guide. koder n'exécute pas les agents, et nous n'avons pas testé leur comportement avec ces fichiers.

<details>
<summary><strong>Ce que koder écrit pour chaque agent</strong></summary>

<!-- readme:agent-table -->
| Agent | Id | Rôles | Workflow | Règles par chemin | MCP | Guide |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [Documenté](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [Documenté](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [Documenté](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [Documenté](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [Documenté](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [Documenté](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [Documenté](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [Documenté](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [Documenté](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

Tout autre agent de [`npx skills`](https://github.com/vercel-labs/skills) reçoit `AGENTS.md` et les skills.

- Les rôles de Pi ont besoin de son extension officielle de sous-agents.
- GitHub Copilot lit `AGENTS.md` dans VS Code, dans sa CLI et dans son agent cloud, mais pas dans les chats de Visual Studio, JetBrains ou Xcode.
- Hermes Agent garde ses serveurs MCP dans votre dossier personnel, que koder ne touche jamais.
- Trae demande d'activer quelques options dans ses réglages. koder les affiche après `koder add`.

</details>

## Frameworks

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>Vérifié</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>Vérifié</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>Vérifié</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>Vérifié</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>Vérifié</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>Documentation seule</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>Documentation seule</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**Vérifié** signifie qu'un test crée un projet avec le générateur officiel et y ajoute le harness. **Documentation seule** signifie que nous avons consulté la documentation officielle, mais qu'un tel test n'existe pas.

<details>
<summary><strong>Skills et serveurs MCP de chaque framework</strong></summary>

<!-- readme:framework-table -->
| Framework | Id | `koder new` | Skills officiels | MCP |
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

koder installe aussi des skills officiels sur les outils que déclare un projet JavaScript : [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills) avec TypeScript, [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli) avec Playwright et [`nuxt/ui`](https://github.com/nuxt/ui) avec Nuxt UI.

Pour Next.js, koder propose aussi des skills de Vercel, l'entreprise qui le possède. Ils sont désactivés tant que vous ne les choisissez pas dans `npx koder-cli skills` ou avec `--skills-from project,company,dependency`.

[Le catalogue des serveurs MCP](../mcp.md) contient les serveurs officiels de services comme Supabase, GitHub, Stripe ou Figma. Ajoutez-les avec `npx koder-cli mcp add` ou avec `--mcp` dans `new` et `add`. koder n'en ajoute aucun de lui-même et ne demande jamais de clés : c'est votre agent qui vous demande de vous connecter.

Sans framework pris en charge, koder trouve quand même les vraies commandes des projets Node.js, Python, PHP, Ruby, Java, Kotlin, Dart, Swift, .NET et Go.

</details>

<sub>Les logos sont des marques de leurs propriétaires respectifs, utilisés seulement pour indiquer la compatibilité. Voir [la source de chaque logo](../../assets/logos/SOURCES.md).</sub>

## Vos fichiers restent les vôtres

- koder montre le plan avant d'écrire, et une deuxième exécution ne change rien.
- Dans les fichiers qui vous appartiennent, il ajoute un bloc délimité ou les clés manquantes. Votre texte et vos valeurs restent tels quels.
- Si un fichier existe déjà avec un autre contenu, il demande. Les fichiers remplacés sont conservés dans `.koder/backup`.

## Comparaison

[ECC](https://github.com/affaan-m/ECC) est un projet bien plus grand avec un autre objectif, et vous pouvez utiliser les deux. Voici ce que disait son README en décembre 2026 :

| | koder | ECC |
|---|---|---|
| Objectif principal | Préparer un dépôt pour les agents d'une équipe | Donner à vos agents un système de travail complet |
| Contenu | Un petit harness, plus les skills que publie chaque framework | Des centaines de skills propres, des dizaines d'agents, des hooks, des règles et une mémoire |
| Où il se trouve | De simples fichiers dans le dépôt | Des plugins, votre dossier personnel ou le projet, selon l'agent |
| Nouveaux projets | Lance le générateur officiel du framework | Non décrit dans son README |
| `doctor` | Note si le dépôt est prêt pour les agents | Vérifie les fichiers installés par ECC et peut les réparer |

Choisissez ECC si vous voulez un catalogue riche, des hooks et une mémoire entre les sessions. Choisissez koder si vous voulez une petite base que toute l'équipe partage dans Git.

## Confidentialité

koder n'a pas de télémétrie et ne fait aucune requête réseau de lui-même. `new` et `add` lancent seulement le générateur officiel et `npx skills add`, et ils affichent d'abord chaque commande. Ces outils ont leurs propres politiques, et koder désactive la télémétrie de `npx skills`. `doctor` s'exécute sur votre ordinateur et n'affiche jamais d'identifiants secrets.

## Contribuer

De nouveaux agents, frameworks et règles sont la meilleure façon d'aider. Un agent ou un framework tient en général dans un seul fichier. Commencez par le [guide de contribution](../../CONTRIBUTING.md) et le [code de conduite](../../CODE_OF_CONDUCT.md). Pour signaler une vulnérabilité, suivez la [politique de sécurité](../../SECURITY.md).

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## Nom et affiliation

koder est développé et maintenu par Koder SpA. Il n'est ni affilié à d'autres projets ou produits nommés Koder, y compris aixplain/koder et koder.ai, ni approuvé par eux, ni lié à eux. Les noms et logos des agents, des frameworks et des outils appartiennent à leurs propriétaires respectifs et sont affichés seulement pour indiquer la compatibilité.

## Licence

[MIT](../../LICENSE), par Koder SpA.
