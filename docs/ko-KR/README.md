<!-- Generated from README.md and scripts/readme/translations/ko-KR.json by "pnpm readme". Do not edit. -->

<!-- readme:banner -->
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/hero/banner-dark.svg" /><img src="../../assets/hero/banner-light.svg" width="100%" alt="터미널: koder 메뉴가 Next.js 앱을 만들면서 프레임워크, 이름, 코딩 에이전트를 묻습니다. 이어서 koder skills가 공식 스킬을 추가하고, koder doctor가 앱을 채점합니다." /></picture>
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
<strong>한국어</strong> |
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
> 이 문서는 자동 번역입니다. 기준 문서는 [영어 README](../../README.md)입니다.
<!-- /readme:notice -->

<h1 align="center">koder</h1>

<p align="center">koder는 코딩 에이전트에 필요한 파일을 각 에이전트의 형식으로 저장소에 추가하고, 그 파일이 더 이상 작동하지 않을 때 알려 주는 명령줄 도구입니다.</p>

<!-- readme:badges -->
<p align="center">
<a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb?style=flat&amp;labelColor=3f3f46" alt="MIT 라이선스" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/v/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 버전" /></a>
<a href="https://www.npmjs.com/package/koder-cli"><img src="https://img.shields.io/npm/dm/koder-cli?color=2563eb&amp;style=flat&amp;labelColor=3f3f46" alt="npm 다운로드 수" /></a>
<a href="#install"><img src="https://img.shields.io/badge/node-%E2%89%A5%2022.20-2563eb?style=flat&amp;labelColor=3f3f46" alt="Node.js 22.20 이상" /></a>
<a href="../doctor.md"><img src="../../assets/badges/doctor.svg" alt="koder doctor로 측정한 이 저장소의 점수" /></a>
</p>

<p align="center">
<a href="https://github.com/Koder-SpA/koder/stargazers"><img src="https://img.shields.io/github/stars/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 스타" /></a>
<a href="https://github.com/Koder-SpA/koder/forks"><img src="https://img.shields.io/github/forks/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 포크" /></a>
<a href="https://github.com/Koder-SpA/koder/graphs/contributors"><img src="https://img.shields.io/github/contributors/Koder-SpA/koder?color=52525b&amp;style=flat&amp;labelColor=3f3f46" alt="GitHub 기여자" /></a>
<a href="https://www.koderspa.com"><img src="https://img.shields.io/badge/website-koderspa.com-52525b?style=flat&amp;labelColor=3f3f46" alt="Koder SpA 웹사이트" /></a>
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

<p align="center"><a href="#install">설치로 이동 ↓</a></p>

> [!IMPORTANT]
> **공식 출처만 사용하세요.** koder는 npm 패키지 [`koder-cli`](https://www.npmjs.com/package/koder-cli) 또는 [github.com/Koder-SpA/koder](https://github.com/Koder-SpA/koder)에서 설치하세요. 다른 곳의 복사본이나 미러는 아무도 검토하지 않으며 악성 코드가 들어 있을 수 있습니다.

<!-- readme:cards -->
<div align="center">
<table>
<tr>
<td align="center" width="33%">
<a href="../agents/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/docs-dark.svg" /><img src="../../assets/icons/docs-light.svg" height="32" alt="" /></picture><br /><strong>문서</strong></a><br />
<sub>에이전트별 가이드</sub>
</td>
<td align="center" width="33%">
<a href="../../CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/contribute-dark.svg" /><img src="../../assets/icons/contribute-light.svg" height="32" alt="" /></picture><br /><strong>기여하기</strong></a><br />
<sub>에이전트, 프레임워크 또는 규칙 추가</sub>
</td>
<td align="center" width="33%">
<a href="https://github.com/Koder-SpA/koder/discussions"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/support-dark.svg" /><img src="../../assets/icons/support-light.svg" height="32" alt="" /></picture><br /><strong>커뮤니티</strong></a><br />
<sub>질문과 아이디어</sub><br />
<a href="../../TROUBLESHOOTING.md"><sub>자주 발생하는 오류와 해결 방법</sub></a>
</td>
</tr>
</table>
</div>
<!-- /readme:cards -->

```text
new -> add -> doctor
```

<a id="install"></a>

## 30초 만에 시작하기

설치할 것은 없습니다. 프로젝트로 이동해 점수를 확인하세요.

```bash
npx koder-cli doctor
```

그런 다음 계획을 살펴보고 빠진 것을 추가하세요.

```bash
npx koder-cli add --dry-run
npx koder-cli add
```

또는 프레임워크의 공식 생성기로 새 프로젝트를 시작하세요.

```bash
npx koder-cli new nextjs my-app --agent claude-code,codex
```

여러 에이전트를 선택하려면 `--agent` 뒤에 id를 쉼표나 공백으로 구분해 적으세요.

다른 프로젝트인 aixplain/koder도 `koder`라는 이름의 명령을 설치합니다. 둘 다 설치되어 있다면 `npx koder-cli`로 이 도구를 실행하세요.

<details>
<summary><strong>요구 사항</strong></summary>

**프로젝트가 JavaScript가 아니어도** koder를 쓰려면 컴퓨터에 Node.js 22.20 이상이 필요합니다. 프로젝트 자체에는 Node.js 파일이나 의존성이 추가되지 않습니다.

`koder new`에는 선택한 프레임워크의 도구도 필요하며, 일부 생성기는 더 최신 Node.js를 요구합니다. 도구가 없으면 koder는 어디서 받을 수 있는지 알려 주고 멈춥니다. 언어를 대신 설치하는 일은 없습니다.

</details>

## 적용 전과 후

공식 생성기로 막 만든 Next.js 앱과 `npx koder-cli add`를 실행한 뒤의 같은 앱입니다.

<!-- readme:scores -->
| | 점수 | 등급 | 오류 | 경고 |
|---|--:|---|--:|--:|
| 전 | **65/100** | `Needs work` | 0 | 6 |
| 후 | **94/100** | `Ready` | 0 | 1 |
<!-- /readme:scores -->

배너는 메뉴로 앱을 만드는 다른 세션을 재생하며, 모든 텍스트는 koder의 실제 출력입니다. 예제에 [더 많은 실제 출력](../../examples/README.md)이 있습니다.

## 제공되는 것

<!-- readme:counts -->
| 항목 | 개수 | 설명 |
|---|--:|---|
| 에이전트 | 16 | 각 형식에 맞춘 지침, 역할, 워크플로, MCP 서버 |
| 프레임워크 | 22 | 공식 생성기, 규칙, 실제 명령 |
| 언어 | 10 | Node.js, Python, PHP, Ruby, Kotlin, Java, Go, Dart, Swift, .NET |
| `koder doctor`의 규칙 | 41 | 문제마다 무엇을 바꿔야 하는지 정확히 알려 줍니다 |
| 공식 스킬 | 50 | 프레임워크에 맞게 추천하며, 해당 프레임워크 제작자의 것만 사용합니다 |
| 역할 | 4 | `leader`, `spec-author`, `implementer`, `reviewer` |
| 워크플로 | 2 | `feature`, `hotfix` |
<!-- /readme:counts -->

- **`AGENTS.md`**: 프로젝트의 실제 명령, 규칙, 제한, 신뢰할 수 없는 콘텐츠를 다루는 방법을 담습니다. 기본으로 읽지 않는 에이전트는 이 파일을 불러오도록 설정됩니다.
- **MCP 서버**: 문서용 Context7과, 공개된 것이 있는 경우 프레임워크의 공식 서버입니다.
- **`DESIGN.md`**: 프런트엔드 프로젝트에서 디자인 결정을 기록하는 템플릿입니다.

모두 저장소 안의 일반 파일입니다. 전부 읽고, 편집하고, 삭제할 수 있습니다.

## 명령

| 명령 | 하는 일 |
|---|---|
| `npx koder-cli` | 현재 폴더를 살펴보고 할 일을 제안하는 메뉴를 엽니다 |
| `npx koder-cli new` | 공식 생성기로 프로젝트를 만든 다음 하네스를 추가합니다 |
| `npx koder-cli add` | 기존 프로젝트에 하네스를 추가합니다 |
| `npx koder-cli skills` | 프레임워크의 공식 스킬을 선택할 수 있습니다 |
| `npx koder-cli mcp` | 서비스와 프레임워크의 공식 MCP 서버를 보여 주고, 선택한 것을 추가합니다 |
| `npx koder-cli doctor` | 프로젝트가 에이전트를 위해 얼마나 준비되었는지 0에서 100까지 채점합니다 |

<details>
<summary><strong>CI나 배지에서 점수 사용하기</strong></summary>

```bash
npx koder-cli doctor --json
npx koder-cli doctor --min-score 80
npx koder-cli doctor --badge badge.svg
```

첫 번째 명령은 [전체 보고서](../schemas.md)를 출력하고, 두 번째는 80점 미만이면 실패하며, 세 번째는 README용 배지를 저장합니다. 점수는 에이전트에 관한 것이며 코드를 평가하지 않습니다. [모든 규칙과 가중치](../doctor.md)를 확인하세요.

</details>

## 에이전트

<!-- readme:agent-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="25%">
<a href="https://code.claude.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/claude-code-dark.svg" /><img src="../../assets/logos/claude-code-light.svg" width="124" height="40" alt="Claude Code" /></picture></a><br /><br />
<strong>Claude Code</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://developers.openai.com/codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codex-dark.svg" /><img src="../../assets/logos/codex-light.svg" height="40" alt="Codex" /></picture></a><br /><br />
<strong>Codex</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://opencode.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/opencode-dark.svg" /><img src="../../assets/logos/opencode-light.svg" height="40" alt="OpenCode" /></picture></a><br /><br />
<strong>OpenCode</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://cursor.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/cursor-dark.svg" /><img src="../../assets/logos/cursor-light.svg" height="40" alt="Cursor" /></picture></a><br /><br />
<strong>Cursor</strong><br />
<sub>문서 기반</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://github.com/features/copilot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/icons/terminal-dark.svg" /><img src="../../assets/icons/terminal-light.svg" height="40" alt="" /></picture></a><br /><br />
<strong>GitHub Copilot</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://geminicli.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/gemini-cli-dark.png" /><img src="../../assets/logos/gemini-cli-light.png" height="40" alt="Gemini CLI" /></picture></a><br /><br />
<strong>Gemini CLI</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://pi.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/pi-dark.svg" /><img src="../../assets/logos/pi-light.svg" height="40" alt="Pi" /></picture></a><br /><br />
<strong>Pi</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://hermes-agent.nousresearch.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/hermes-agent-dark.svg" /><img src="../../assets/logos/hermes-agent-light.svg" height="40" alt="Hermes Agent" /></picture></a><br /><br />
<strong>Hermes Agent</strong><br />
<sub>문서 기반</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://antigravity.google"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/antigravity-cli-dark.svg" /><img src="../../assets/logos/antigravity-cli-light.svg" height="40" alt="Antigravity CLI" /></picture></a><br /><br />
<strong>Antigravity CLI</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://kiro.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kiro-cli-dark.svg" /><img src="../../assets/logos/kiro-cli-light.svg" height="40" alt="Kiro" /></picture></a><br /><br />
<strong>Kiro</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://github.com/QwenLM/qwen-code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/qwen-code-dark.svg" /><img src="../../assets/logos/qwen-code-light.svg" height="40" alt="Qwen Code" /></picture></a><br /><br />
<strong>Qwen Code</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://zed.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/zed-dark.svg" /><img src="../../assets/logos/zed-light.svg" height="40" alt="Zed" /></picture></a><br /><br />
<strong>Zed</strong><br />
<sub>문서 기반</sub>
</td>
</tr>
<tr>
<td align="center" width="25%">
<a href="https://mistral.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/mistral-vibe-dark.svg" /><img src="../../assets/logos/mistral-vibe-light.svg" height="40" alt="Mistral Vibe" /></picture></a><br /><br />
<strong>Mistral Vibe</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://www.kimi.com/code"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kimi-code-cli-dark.svg" /><img src="../../assets/logos/kimi-code-cli-light.svg" height="40" alt="Kimi Code" /></picture></a><br /><br />
<strong>Kimi Code</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://www.trae.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/trae-dark.png" /><img src="../../assets/logos/trae-light.png" height="40" alt="Trae" /></picture></a><br /><br />
<strong>Trae</strong><br />
<sub>문서 기반</sub>
</td>
<td align="center" width="25%">
<a href="https://www.codebuddy.ai"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/codebuddy-dark.svg" /><img src="../../assets/logos/codebuddy-light.svg" height="40" alt="CodeBuddy" /></picture></a><br /><br />
<strong>CodeBuddy</strong><br />
<sub>문서 기반</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:agent-grid -->

**문서 기반**은 파일 경로와 형식이 에이전트의 공식 문서를 따른다는 뜻이며, 해당 문서는 각 가이드에 링크되어 있습니다. koder는 에이전트를 실행하지 않으며, 에이전트가 이 파일들로 어떻게 동작하는지 테스트하지 않았습니다.

<details>
<summary><strong>koder가 에이전트별로 작성하는 것</strong></summary>

<!-- readme:agent-table -->
| 에이전트 | Id | 역할 | 워크플로 | 경로 규칙 | MCP | 가이드 |
|---|---|:-:|---|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/claude-code.md) |
| Codex | `codex` | ✓ | `$feature` |  | ✓ | [문서 기반](../agents/codex.md) |
| OpenCode | `opencode` | ✓ | `/feature` |  | ✓ | [문서 기반](../agents/opencode.md) |
| Cursor | `cursor` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/cursor.md) |
| GitHub Copilot | `github-copilot` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/github-copilot.md) |
| Gemini CLI | `gemini-cli` | ✓ | `/feature` |  | ✓ | [문서 기반](../agents/gemini-cli.md) |
| Pi | `pi` | ✓ | `/feature` |  | ✓ | [문서 기반](../agents/pi.md) |
| Hermes Agent | `hermes-agent` |  | `/feature` |  |  | [문서 기반](../agents/hermes-agent.md) |
| Antigravity CLI | `antigravity-cli` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/antigravity-cli.md) |
| Kiro | `kiro-cli` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/kiro-cli.md) |
| Qwen Code | `qwen-code` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/qwen-code.md) |
| Zed | `zed` |  | `/feature` |  | ✓ | [문서 기반](../agents/zed.md) |
| Mistral Vibe | `mistral-vibe` | ✓ | `/feature` |  | ✓ | [문서 기반](../agents/mistral-vibe.md) |
| Kimi Code | `kimi-code-cli` | ✓ | `/skill:feature` |  | ✓ | [문서 기반](../agents/kimi-code-cli.md) |
| Trae | `trae` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/trae.md) |
| CodeBuddy | `codebuddy` | ✓ | `/feature` | ✓ | ✓ | [문서 기반](../agents/codebuddy.md) |
<!-- /readme:agent-table -->

[`npx skills`](https://github.com/vercel-labs/skills)의 다른 모든 에이전트는 `AGENTS.md`와 스킬을 받습니다.

- Pi의 역할에는 공식 하위 에이전트 확장이 필요합니다.
- GitHub Copilot은 VS Code, CLI, 클라우드 에이전트에서는 `AGENTS.md`를 읽지만 Visual Studio, JetBrains, Xcode의 채팅에서는 읽지 않습니다.
- Hermes Agent는 MCP 서버를 홈 폴더에 보관하며, koder는 그곳을 절대 건드리지 않습니다.
- Trae는 설정에서 몇 가지 스위치를 켜야 합니다. koder가 `koder add` 후에 목록을 보여 줍니다.

</details>

## 프레임워크

<!-- readme:framework-grid -->
<div align="center">
<table>
<tr>
<td align="center" width="20%">
<a href="https://nextjs.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nextjs-dark.svg" /><img src="../../assets/logos/nextjs-light.svg" height="40" alt="Next.js" /></picture></a><br /><br />
<strong>Next.js</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://nestjs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nestjs-dark.svg" /><img src="../../assets/logos/nestjs-light.svg" height="40" alt="NestJS" /></picture></a><br /><br />
<strong>NestJS</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://react.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-dark.svg" /><img src="../../assets/logos/react-light.svg" height="40" alt="React (Vite)" /></picture></a><br /><br />
<strong>React (Vite)</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://angular.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/angular-dark.svg" /><img src="../../assets/logos/angular-light.svg" height="40" alt="Angular" /></picture></a><br /><br />
<strong>Angular</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://nuxt.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/nuxt-dark.svg" /><img src="../../assets/logos/nuxt-light.svg" height="40" alt="Nuxt" /></picture></a><br /><br />
<strong>Nuxt</strong><br />
<sub>검증됨</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://svelte.dev/docs/kit"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/sveltekit-dark.svg" /><img src="../../assets/logos/sveltekit-light.svg" height="40" alt="SvelteKit" /></picture></a><br /><br />
<strong>SvelteKit</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://astro.build"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/astro-dark.svg" /><img src="../../assets/logos/astro-light.svg" height="40" alt="Astro" /></picture></a><br /><br />
<strong>Astro</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://expo.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/expo-dark.svg" /><img src="../../assets/logos/expo-light.svg" height="40" alt="Expo (React Native)" /></picture></a><br /><br />
<strong>Expo (React Native)</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://www.djangoproject.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/django-dark.svg" /><img src="../../assets/logos/django-light.svg" height="40" alt="Django" /></picture></a><br /><br />
<strong>Django</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://fastapi.tiangolo.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/fastapi-dark.svg" /><img src="../../assets/logos/fastapi-light.svg" height="40" alt="FastAPI" /></picture></a><br /><br />
<strong>FastAPI</strong><br />
<sub>검증됨</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://go.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/go-dark.svg" /><img src="../../assets/logos/go-light.svg" height="40" alt="Go" /></picture></a><br /><br />
<strong>Go</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://laravel.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/laravel-dark.svg" /><img src="../../assets/logos/laravel-light.svg" height="40" alt="Laravel" /></picture></a><br /><br />
<strong>Laravel</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://rubyonrails.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/rails-dark.svg" /><img src="../../assets/logos/rails-light.svg" height="40" alt="Ruby on Rails" /></picture></a><br /><br />
<strong>Ruby on Rails</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://spring.io/projects/spring-boot"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/spring-boot-dark.svg" /><img src="../../assets/logos/spring-boot-light.svg" height="40" alt="Spring Boot" /></picture></a><br /><br />
<strong>Spring Boot</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://reactnative.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/react-native-dark.svg" /><img src="../../assets/logos/react-native-light.svg" height="40" alt="React Native" /></picture></a><br /><br />
<strong>React Native</strong><br />
<sub>검증됨</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://flutter.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/flutter-dark.svg" /><img src="../../assets/logos/flutter-light.svg" height="40" alt="Flutter" /></picture></a><br /><br />
<strong>Flutter</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://ionicframework.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/ionic-capacitor-dark.svg" /><img src="../../assets/logos/ionic-capacitor-light.svg" height="40" alt="Ionic (Capacitor)" /></picture></a><br /><br />
<strong>Ionic (Capacitor)</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://dotnet.microsoft.com/apps/maui"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/dotnet-maui-dark.svg" /><img src="../../assets/logos/dotnet-maui-light.svg" width="50" height="50" alt=".NET MAUI" /></picture></a><br /><br />
<strong>.NET MAUI</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.android.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/android-kotlin-dark.svg" /><img src="../../assets/logos/android-kotlin-light.svg" height="40" alt="Android (Kotlin)" /></picture></a><br /><br />
<strong>Android (Kotlin)</strong><br />
<sub>검증됨</sub>
</td>
<td align="center" width="20%">
<a href="https://www.swift.org"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-package-dark.svg" /><img src="../../assets/logos/swift-package-light.svg" height="40" alt="Swift Package" /></picture></a><br /><br />
<strong>Swift Package</strong><br />
<sub>검증됨</sub>
</td>
</tr>
<tr>
<td align="center" width="20%">
<a href="https://kotlinlang.org/multiplatform/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/kotlin-multiplatform-dark.svg" /><img src="../../assets/logos/kotlin-multiplatform-light.svg" height="40" alt="Kotlin Multiplatform" /></picture></a><br /><br />
<strong>Kotlin Multiplatform</strong><br />
<sub>문서만 확인</sub>
</td>
<td align="center" width="20%">
<a href="https://developer.apple.com/swiftui/"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/logos/swift-ios-dark.svg" /><img src="../../assets/logos/swift-ios-light.svg" height="40" alt="iOS (SwiftUI)" /></picture></a><br /><br />
<strong>iOS (SwiftUI)</strong><br />
<sub>문서만 확인</sub>
</td>
</tr>
</table>
</div>
<!-- /readme:framework-grid -->

**검증됨**은 테스트가 공식 생성기로 프로젝트를 만들고 하네스를 추가한다는 뜻입니다. **문서만 확인**은 공식 문서는 확인했지만 그러한 테스트는 없다는 뜻입니다.

<details>
<summary><strong>프레임워크별 스킬과 MCP 서버</strong></summary>

<!-- readme:framework-table -->
| 프레임워크 | Id | `koder new` | 공식 스킬 | MCP |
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

koder는 JavaScript 프로젝트가 선언한 도구의 공식 스킬도 설치합니다. TypeScript가 있으면 [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills), Playwright가 있으면 [`microsoft/playwright-cli`](https://github.com/microsoft/playwright-cli), Nuxt UI가 있으면 [`nuxt/ui`](https://github.com/nuxt/ui)입니다.

Next.js의 경우 koder는 소유 회사인 Vercel의 스킬도 제공합니다. `npx koder-cli skills` 또는 `--skills-from project,company,dependency`(으)로 선택하기 전까지는 꺼져 있습니다.

[MCP 서버 카탈로그](../mcp.md)에는 Supabase, GitHub, Stripe, Figma 같은 서비스의 공식 서버가 있습니다. `npx koder-cli mcp add` 또는 `new`와 `add`의 `--mcp`로 추가하세요. koder는 스스로 추가하지 않으며 키를 요구하지도 않습니다. 로그인은 에이전트가 요청합니다.

지원되는 프레임워크가 없어도 koder는 Node.js, Python, PHP, Ruby, Java, Kotlin, Dart, Swift, .NET, Go 프로젝트의 실제 명령을 찾습니다.

</details>

<sub>로고는 각 소유자의 상표이며 호환성을 나타내는 용도로만 사용합니다. [각 로고의 출처](../../assets/logos/SOURCES.md)를 확인하세요.</sub>

## 파일은 그대로 당신의 것입니다

- koder는 쓰기 전에 계획을 보여 주며, 두 번째 실행에서는 아무것도 바뀌지 않습니다.
- 사용자 소유의 파일에는 표시된 블록이나 빠진 키만 추가합니다. 작성한 글과 값은 그대로 유지됩니다.
- 파일이 다른 내용으로 이미 있으면 물어봅니다. 교체된 파일은 `.koder/backup`에 저장됩니다.

## 비교

[ECC](https://github.com/affaan-m/ECC)는 목표가 다른 훨씬 큰 프로젝트이며, 둘을 함께 쓸 수 있습니다. 다음은 2026년 12월 기준 README의 내용입니다.

| | koder | ECC |
|---|---|---|
| 주요 목표 | 하나의 저장소를 팀의 에이전트에 맞게 준비하기 | 에이전트에 완전한 작업 시스템 제공하기 |
| 내용 | 작은 하네스와 각 프레임워크가 공개한 스킬 | 수백 개의 자체 스킬, 수십 개의 에이전트, 훅, 규칙, 메모리 |
| 위치 | 저장소 안의 일반 파일 | 에이전트에 따라 플러그인, 홈 폴더 또는 프로젝트 |
| 새 프로젝트 | 프레임워크의 공식 생성기를 실행합니다 | README에 설명 없음 |
| `doctor` | 저장소가 에이전트를 위해 얼마나 준비되었는지 채점합니다 | ECC가 설치한 파일을 확인하고 복구할 수 있습니다 |

풍부한 카탈로그, 훅, 세션 간 메모리를 원하면 ECC를 선택하세요. 팀 전체가 Git으로 공유하는 작은 기반을 원하면 koder를 선택하세요.

## 개인정보 보호

koder에는 원격 측정이 없으며 자체적으로 네트워크 요청을 보내지 않습니다. `new`와 `add`는 공식 생성기와 `npx skills add`만 실행하고, 각 명령을 먼저 보여 줍니다. 이 도구들에는 자체 정책이 있으며, koder는 `npx skills`의 원격 측정을 끕니다. `doctor`는 사용자의 컴퓨터에서 실행되며 자격 증명을 절대 출력하지 않습니다.

## 기여하기

새로운 에이전트, 프레임워크, 규칙을 추가하는 것이 가장 큰 도움이 됩니다. 에이전트나 프레임워크는 보통 파일 하나입니다. [기여 가이드](../../CONTRIBUTING.md)와 [행동 강령](../../CODE_OF_CONDUCT.md)부터 읽어 보세요. 취약점을 신고하려면 [보안 정책](../../SECURITY.md)을 따르세요.

<!-- readme:star-history -->
<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date&amp;theme=dark" /><img src="https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->
<!-- /readme:star-history -->

## 이름과 제휴 관계

koder는 Koder SpA가 개발하고 유지 관리합니다. aixplain/koder와 koder.ai를 포함해 Koder라는 이름의 다른 프로젝트나 제품과 제휴하거나 관련이 없으며, 그들의 보증을 받지도 않았습니다. 에이전트, 프레임워크, 도구의 이름과 로고는 각 소유자의 것이며 호환성을 나타내기 위해서만 표시합니다.

## 라이선스

[MIT](../../LICENSE), Koder SpA 제공.
