# Design decisions

## The name

The project and the command are called `koder`, the brand of Koder SpA, which maintains it. The npm package is `koder-cli`: see [the npm package](#the-npm-package).

Other projects have a similar name. [aixplain/koder](https://github.com/aixplain/koder) is a coding agent that also installs a command `koder`, and [koder.ai](https://koder.ai) builds apps. We kept the name, and the README and `NOTICE` say that they are not related to this project.

- With both commands installed, `koder` runs the one that comes first in the `PATH`, and both have a `doctor`. `npx koder-cli` avoids the clash: it looks in the project, in the global folder of npm and in the npm registry, and the installer of aixplain/koder uses its own folder. That is why the README always writes `npx koder-cli`.
- `koder-cli`, `koder-doctor`, `kdoctor` and `agent-ready` were left out as the name of the project and the command. The first two still say Koder, so they would not end the confusion. The other two lose the brand, and [`kdoctor`](https://github.com/Kotlin/kdoctor) is already a tool of Kotlin.

## The npm package

The package is `koder-cli` since December 27, 2026, and the command that it installs is still `koder`.

- `koder` was the first choice. Nobody has it in npm, but the registry rejected it with E403: "Package name too similar to existing packages code,node,bower".
- `@koder-spa/koder`, the name that npm suggested, was the first plan after that. The filter does not apply to names with a scope.
- `koder-cli` is the final choice: it is shorter to type and needs no scope. npm accepted it, and 0.1.0 was published on December 27, 2026. Later versions come from the release workflow, with provenance and the approval of the environment `npm`: see [releasing.md](releasing.md).

The name can still change:

- **npm releases `koder`**: we are asking its support. Then use `koder`.
- **The package needs a scope**: use `@koder-spa/koder`. The npm account must own the scope `@koder-spa`. The branch `scoped-name-fallback` has the repository with that name.

Each change is one commit:

1. Replace the name in the files, and generate the rest again. `NEW` is `@koder-spa/koder` or `koder`:

   ```bash
   export NEW='@koder-spa/koder'
   git grep -lF 'koder-cli' -- ':!docs/decisions.md' ':!CHANGELOG.md' | xargs perl -pi -e 's{koder-cli}{$ENV{NEW}}g'
   pnpm generate
   pnpm check
   ```

   This covers `package.json`, the messages in `src/`, the README with its translations and its banner, the guides, `release.yml`, the issue template, and the tests. `test/unit/package-name.test.ts` fails if an instruction still has another name.
2. Update this section, the note about the name in [releasing.md](releasing.md), and the changelog.
3. Publish the first version of the new package by hand and add its trusted publisher, as in releasing.md. The configuration of one package does not move to another.
4. Keep `koder-cli` in npm, and point to the new name with `npm deprecate koder-cli "Renamed to NEW"`.

## One neutral harness and one adapter per agent

The content lives once in `harness/`. Each file in `src/agents/` translates it. The formats are not portable, and copying the text into seven sets of templates would let them drift apart.

koder does not keep a list of every agent that can install skills. It passes the id to `npx skills`, which maintains that list.

## Three ways to write a file

- **Files owned by koder**, such as roles and workflows. `.koder/harness.json` stores a hash of the official version that was last accepted. Comparing it with the current file and the new version tells an outdated file from one that the team edited.
- **Managed blocks** in files that belong to the user, such as `AGENTS.md` and `.gitignore`. Next.js does the same in `AGENTS.md`, and both blocks live together.
- **Added keys** in JSON and TOML. Existing values win. An MCP server is added whole or not at all, because mixing two definitions gives a broken one.

A future `koder update` can use the same manifest and the same plan.

## What we learned from the real CLIs

Formats were checked in the official documentation in December 2026. Codex 0.180, OpenCode 1.19, Gemini CLI 0.74, Pi 1.12 and Claude Code 2.1 were also run on a generated project. Cursor and Hermes Agent were checked only in their documentation.

- OpenCode documents a `permissions` list for agents. Version 1.19 ignores it without a warning, so a read-only role could edit files. The older `permission` field works, and koder writes that one.
- Codex agent files cannot restrict the sandbox. The limits of each role are only text there.
- Codex and Cursor use skills instead of project commands. For them, and for Hermes, workflows are skills in `.agents/skills`.
- Claude Code reads `AGENTS.md` by itself only when there is no `CLAUDE.md`. koder writes the import so that both cases work.
- The Gemini CLI documentation says that Antigravity CLI replaced it in June 2026. koder keeps the `gemini-cli` adapter because the package still works.
- In the frontmatter, `description: Use first: then stop` is not valid YAML. Pi and `npx skills` skip the file, while Claude Code, OpenCode and Gemini CLI repair it. That is why it is a warning and not an error.

### Third wave of agents

Agent discovery was guided by the public [ECC](https://github.com/affaan-m/ECC) repository (MIT); formats were verified against each agent's official documentation.

Some of these programs accept any model server. For them we used a local server that records each request, so we could see which instructions, roles, tools and rules reach the model. "Real CLI" in the README has that meaning here.

- **Qwen Code 0.31** was checked that way: `AGENTS.md`, the roles and the tools each one can use, `/feature`, the path rules and the MCP servers. It reads `AGENTS.md` next to `QWEN.md` by default.
- **Antigravity CLI 1.6 and Kiro CLI 3.14** start, but they load nothing from a project before you sign in. Their formats come from the documentation only.
- Antigravity warns that an unknown tool name can hang a subagent. The roles list only the tool names that its page about subagents shows, so `spec-author` can read files but has no search tool.
- Antigravity shares `.agents/` with other agents. koder detects it by its own files, such as `.agents/mcp_config.json`, and not by the folder.
- Kiro CLI also reads `.agents/skills`, but the documentation of Kiro IDE and Kiro Web names only `.kiro/skills`. The workflows go there so that all of them find `/feature`.
- **Mistral Vibe 3.2** was checked with the recording server: `AGENTS.md`, the list of roles, `/feature` and the MCP servers. The tools of each role were checked with the parser of Vibe itself, not in a running subagent.
- **Zed** is an editor, so it was not run. Its formats come from its documentation, and its source confirms that `context_servers` works in project settings.
- Zed is detected by the `agent` or `context_servers` keys in `.zed/settings.json`. Many teams keep only editor settings there.
- Vibe declares MCP servers as a list, `[[mcp_servers]]`, so the TOML merge compares the `name` of each entry.
- **Kimi Code 2.11** and **CodeBuddy Code 2.192** were checked with the recording server: `AGENTS.md`, the roles and the tools each one can use, the workflows and the MCP servers. The path rules were checked in CodeBuddy. Kimi Code has none.
- The documentation of Kimi Code says that a custom agent receives `AGENTS.md` on its own. Version 2.11 does not send it, unless the file of the agent contains `${base_prompt}`, so koder writes that variable.
- Kimi Code also reads `.agents/agents`, where Antigravity keeps its roles. With both installed, the files in `.kimi-code/agents` win.
- CodeBuddy ignores `AGENTS.md` when there is a `CODEBUDDY.md`. koder adds the import only in that case and never creates the file. CodeBuddy and Claude Code share `.mcp.json`, with the same format.
- **Trae** is an editor, so it was not run. Its documentation shows no placeholder for the text after a command, so the workflow refers to the message of the user.

### GitHub Copilot

Its formats come from the documentation of GitHub and VS Code, read on December 30, 2026. No program of Copilot was run.

- **No `.github/copilot-instructions.md`.** VS Code, Copilot CLI, the cloud agent and code review read `AGENTS.md`, and they add both files together, so a second one would repeat the rules. Zed would also stop reading `AGENTS.md`, because it loads only the first file of its list. The chats of GitHub.com, Visual Studio, JetBrains IDEs, Eclipse and Xcode do not read `AGENTS.md`, and the guide of the agent says so.
- **Workflows are skills, not prompt files.** `.github/prompts` works only in the Local mode of VS Code, which will be removed by February 2027, and Copilot CLI does not read it. `.agents/skills` is one of the three project folders that GitHub documents, and other agents share it.
- **MCP servers go in `.mcp.json`.** Copilot CLI and the Copilot mode of VS Code read it, with the same format as Claude Code. `.vscode/mcp.json` belongs to the same deprecated mode, and Copilot CLI ignores it. The cloud agent takes its servers from the settings of the repository, which no file can change.
- The roles use the tool aliases that GitHub documents. A role with a list of tools gets no MCP tools, because Copilot has no alias for all the servers. `include-custom-instructions` gives `AGENTS.md` to a role that Copilot CLI starts as a subagent.
- Copilot CLI also reads `CLAUDE.md`, `.claude/agents` and `.claude/rules`. With Claude Code in the same project, the roles of `.github/agents` win, but the CLI can load a path rule twice. koder writes both, because the other programs of Copilot read only `.github/instructions`.
- koder writes no hooks for any agent, and Copilot is not an exception.

### Agents that left the catalog

**Continue** had an adapter that worked with its CLI 1.5. The README of its repository says that it is no longer maintained and is read-only, and the last version of the CLI is from June 2026. Nobody fixes the formats that koder would write, so an adapter would only get older. `--agent continue` still works like any other id of `npx skills`: the project gets `AGENTS.md` and the skills. The adapter can come back if the project does.

## Languages

koder used to assume npm scripts. Now each language is one file in `src/ecosystems/`, and a framework can change its commands.

- koder reads the manifest files and never runs a tool to inspect a project. It lists a command only when a dependency, a configuration file or the language itself provides it.
- The rules about agents (instructions, roles, skills, MCP, secrets and drift) are the same for every language. Only the `scripts/*` rules and the environment files change.
- `koder doctor` asks for a test runner and a linter in Python, PHP and Ruby. It asks for nothing else in Go, where both are built in, or in Java, where the compiler checks the types and no linter is common to most projects. Static types are optional in Python, PHP and Ruby, so koder documents a type checker but does not ask for one.
- Many projects in other languages have a `package.json` for their assets. A `go.mod`, `pom.xml`, `composer.json`, `pyproject.toml` or `manage.py` wins over it. A `Gemfile` or a `requirements.txt` does not, because Node.js projects have them too.
- Dart, Swift and .NET ask only for tests, because their analyzer or compiler checks the types and the formatter comes with the SDK. Kotlin asks for nothing, like Java, whose Gradle commands it reuses.
- `dotnet test` succeeds without a test project, and `flutter test` fails without a `test` folder. koder lists a test command only when there are tests to run.
- Swift gets a linter only where the team configured one: `swift format`, which is part of the toolchain, or SwiftLint, which is not official but is the common choice.
- An Xcode project gets `xcodebuild` with its shared scheme. The tests need the name of a simulator, and koder writes `iPhone 17` with a note about how to find another one. It does not run Xcode to look for it.
- A `pubspec.yaml` or a .NET solution also wins over a `package.json`. A `Package.swift` does not, because many npm packages have one for their native part.
- `koder new` runs the version command of a generator before using it, and reads the answer. Looking for the program is not enough: macOS ships `java` and `rails` stubs that only ask to install the real one.

## Official skills only

A skill is text that an agent follows with full permissions, so koder installs only the ones published by the organization of the framework or language. Next.js, NestJS, Angular, SvelteKit, Expo, FastAPI, Laravel, Flutter, Android, Kotlin and .NET publish theirs. React, Nuxt, Astro, Django, Go and Rails do not, the ones of Apple come inside Xcode, and the ones of Spring Boot, React Native and Ionic do not fit, so koder installs none for them. Their conventions still come with the harness, and `koder doctor` does not ask for skills in a project whose framework has none in koder.

Every source was read again on December 26, 2026, with `npx skills add <source> --list --full-depth` and in the repositories of each organization. The sources that koder uses were listed again on December 30, 2026, and all of them still publish what it recommends. `test/unit/skill-sources.test.ts` has the organization of each source, so a new one needs a decision:

- **Next.js**: the skills to adopt or optimize Cache Components and Partial Prefetching are left out, because they need a decision of the team first. `vercel-labs/next-skills` is empty now and points to `vercel/next.js`.
- **Angular**: `angular-new-app` creates an application, which `koder new` already does.
- **SvelteKit**: `svelte-mcp-feedback` prepares public issues for the Svelte team.
- **Expo**: the skills of EAS use a hosted service. The rest that koder leaves out are for one feature or for a migration.
- **Laravel**: `laravel/agent-skills` has skills for Laravel Cloud, Nightwatch and the starter kits. The others in Boost depend on the packages of each application, and Boost installs them.
- **Spring Boot**: `spring-projects/spring-tools` has ten skills. All of them except the one that creates a project use the MCP server of its plugin, which needs Java 25 and downloads a language server. `npx skills` would copy them without that server.
- **Astro**: `withastro/skills` exists, but it is empty.
- **React and Django**: their organizations only have skills to maintain their own repositories.
- **Nuxt**: only some modules have one, such as Nuxt UI, and an application may not use them.
- **Rails**: `modernize-rails-app` is in `basecamp/house-skills`. 37signals publishes it, not the `rails` organization, so koder does not install it.

`vercel-labs/agent-skills` has skills for React and React Native. Vercel publishes them, not the React team, so koder offers three of them only in Next.js, which is of Vercel. The ones of uv, Ruff, ty and Gradle come from their own authors, and nobody has decided yet if koder should recommend them.

### Several sources for one project

A preset has a list of sources. One of them can be of the framework, and applies always. The others are about a tool and have `needs`: the project gets them only when its `package.json` declares one of those packages. A skill about something that the project does not use only takes room in the context of the agent.

| Source | Skills | Needs |
|---|---|---|
| `microsoft/typescript-skills` | `typescript-strict` | `typescript` |
| `microsoft/playwright-cli` | `playwright-cli` | `@playwright/test` or `playwright` |
| `nuxt/ui` | `nuxt-ui` | `@nuxt/ui`, in Nuxt and in projects without a preset, such as Vue with Vite |

- Each source is one `npx skills add` command. koder shows all of them before it runs the first one. `koder new` does not know the dependencies before the generator runs, so there it adds "only with" and the package.
- If one source fails, koder installs the others, says which one failed and exits with an error. Running it again installs only what is missing.
- Only the `package.json` of the folder counts. In a monorepo, run `koder add` in the package that declares the tool.
- koder does not remove a skill when the project stops using the tool. After adding a dependency, `koder add` installs its skills.
- `.koder/harness.json` still keeps only names, so its format is the same. A name that matches the `pattern` of a source with `needs` belongs to it, and any other name to the source of the framework. The selector shows only the skills that follow this rule, which also hides `dev`, a skill to maintain playwright-cli, and the ones of TypeScript that koder left out.
- A chosen skill waits in the manifest while the project does not declare its package.
- `koder doctor` asks for skills only when the framework has its own. A project is not worse without the ones about a tool.
- **`typescript-update` was left out.** It is a skill of Microsoft, but its first step runs `npx -y @sanders_n/check-ts7@0.1`, a package in the personal npm account of a member of the team. koder accepts only official skills that do not run code of third parties. It can be reviewed again if that package moves to an official organization, such as `@typescript` or `@microsoft`.
- For the same reason, the selector does not offer `typescript-build-references` or `typescript-publish-types`, which run other packages with `npx --yes`. It does not offer `typescript-project-setup` and `typescript-report-issue` either: a generator already creates the project, and the other one is to report bugs of TypeScript. `typescript-strict` uses only the compiler of the project.
- One test reads every real source. A source that does not answer is reported as skipped, because the fault is not of koder. It fails if the repository is gone, if it has no valid skills, if a recommended name is missing, or if Git and npm work and no source can be read.

### Kinds of skills

Each source has a kind, which the selector shows as a group and `--skills-from` accepts:

| Kind | Who publishes it | By default |
|---|---|---|
| `project` | The framework itself | On |
| `company` | The company that owns the framework | Off |
| `dependency` | The authors of a tool in `package.json` | On |

- The only `company` source is `vercel-labs/agent-skills`, and only in Next.js. The owner of koder decided it. React and React Native do not get it, because Vercel does not own them.
- Choosing the title of a group chooses all its skills, also the ones that koder does not recommend, and each one can still be changed.
- `--skills-from` takes the list of koder for those kinds, and not everything that the source publishes. It is saved like a choice of the selector, so later runs follow it. A kind that the framework does not have gives a note, and it is an error when nothing is left.
- There is no kind for skills about agents in general, such as `anthropics/skills`, because koder has no source of that kind.
- `koder doctor` names the source of the company and never asks for it.

**What a skill may run.** A skill is left out when its own steps run a package of a third party, by default and by themselves: `typescript-update` starts with one from a personal account. A skill can stay when it only mentions a known tool as an option. One of the 70 rules of `vercel-react-best-practices`, of low impact, suggests `npx svgo --precision=1 --multipass icon.svg` to make an SVG smaller. If a later version of a skill of Vercel runs packages of third parties in its steps, koder will leave it out.

The skills of `vercel-labs/agent-skills` that koder does not offer, read on December 26, 2026:

- `deploy-to-vercel`, `vercel-cli-with-tokens` and `vercel-optimize` need an account of Vercel.
- `writing-guidelines` loads its rules from the network each time, so they can change without a review.
- `vercel-react-native-skills` is about React Native, and `web-design-guidelines` is about any interface.

## Official MCP servers only

koder configures the server of a framework only when its own authors publish it, it works without an account or a key, and it starts with what the project already needs. Each one was started or called on December 26, 2026, except the one of Flutter, which needs its SDK.

- **Documentation, by URL**: Nuxt, SvelteKit, Astro, Laravel, .NET MAUI (Microsoft Learn), and Kotlin for Android and Kotlin Multiplatform.
- **Libraries, by URL**: klibs.io, the catalog of JetBrains, for Kotlin Multiplatform. The documentation of Kotlin recommends the server.
- **On the computer**: Next.js, Angular and Flutter.
- **They need an account**: Expo, and services such as Vercel, Supabase, Figma, Stripe and GitHub. koder adds them only when someone asks, with the catalog below.
- **Go**: `gopls mcp` is experimental, and `gopls` is not part of the Go installation. Without it, every agent would show a server that fails. koder mentions it, and has it in the catalog.
- **Android**: the Developer Knowledge server of Google covers developer.android.com. Google offers it without credentials to try it, and recommends a key for regular use.
- **Laravel Boost and Spring Tools**: their servers come with a package or a plugin that the team installs.
- NestJS, React, Django, FastAPI, Rails, React Native, Ionic and Swift have no public server for this that we could find.

### The catalog of MCP servers

`src/mcp/catalog.ts` has the official servers, and [mcp.md](mcp.md) shows them. The presets take theirs from it, so each address is written once. By default nothing else is added.

How each one was checked, on December 26, 2026, without an account:

- The page of its publisher documents that address or command. For Grafana, it is the official MCP registry, where the publisher proves its identity.
- The remote ones answered, or asked for an account as expected. `pnpm mcp:ping` repeats this check. It is not in CI, because a service that is down is not a fault of koder.
- Claude Code 2.1, Codex and OpenCode read the files that `koder add --mcp` wrote, in a temporary project. OpenCode connected to the ones without an account and asked to sign in to Supabase.
- Playwright, Chrome DevTools, Firebase, Next.js and Angular were started on the computer. Dart, NuGet, Azure, gopls, Xcode and Laravel Boost were checked only in their documentation.

What koder does with them:

- koder writes the address and nothing else. The agent asks to sign in. koder has no option for a key, and it never asks for one.
- GitHub, Render and Slack do not let an agent register itself, and Figma accepts only the agents of its catalog. koder says it before adding them, because the sign-in can need a step by hand. OpenCode, for example, does not connect to the one of GitHub.
- An experimental server is shown with a warning, and never added by default. Stripe is one of them because it calls its server a public preview.
- Chrome DevTools sends usage data and the addresses of pages to Google by default. koder adds it with `--no-usage-statistics --no-performance-crux`.
- `.koder/harness.json` records the added servers, so an agent that is added later gets them too. In the agents that were already there, a server that the team deleted stays deleted.
- `koder mcp add` works without the harness. Then it writes only the MCP files, and no manifest.
- `koder doctor` checks the format of every server and never asks for one of the catalog.

Left out:

| Server | Reason |
|---|---|
| `@modelcontextprotocol/server-postgres` | Its authors deprecated it. The PostgreSQL project has no server |
| MongoDB and Redis | The local ones need a connection string, which is a secret. The documentation of MongoDB does not describe the remote one |
| Datadog and CircleCI | They have remote servers, but we could not find those addresses in their documentation |
| Terraform | It needs Docker, and we could not try it |
| Shopify | Its server sends usage data, and only an environment variable turns it off |
| Storybook, Spring Tools and Compose Hot Reload | They work inside a package or a plugin that the project installs |
| Vue DevTools and the server of React | The first is a release candidate, and the second is not published |

## Mobile apps

React Native, Flutter, Ionic with Capacitor, Kotlin Multiplatform, .NET MAUI, Android, iOS and Swift packages. Checked in December 2026.

- **React Native** uses the CLI of the community, which the official documentation describes for apps without Expo. The name of the app becomes a class, so `my-app` is created as `MyApp` in the folder `my-app`. The generator does not accept pnpm.
- `react-native` used to be another name of the Expo preset. Now it is its own preset, and Expo is only `expo`.
- **Flutter** gets only the folders of Android and iOS. `flutter create` adds the web and the desktop by default, and `--suppress-analytics` turns off its telemetry. The MCP server is part of the Dart SDK, so the installed Flutter pins its version.
- **Ionic** creates an app with React, because `koder new` has no question for the type of project. `koder add` also works with Angular and Vue. `ionic start --confirm` answers yes to creating an Ionic account, so koder uses `--no-interactive`, which answers no. The CLI has no option against telemetry, but it sends none with `CI=1`.
- **Kotlin Multiplatform** has no `koder new`. The stable wizard works in the browser and in the IDE. The command `kotlin new` belongs to the Kotlin Toolchain, which its own documentation calls alpha and which replaces Gradle. `gonew` was left out for the same reason. The preset detects Gradle projects only.
- **.NET MAUI** is created without a test project, because the template has none. `koder doctor` points it out. The template needs the `maui` workload, which koder checks and never installs.
- **Android** uses `android create` from the Android CLI of Google, stable since version 1. `--no-metrics` turns off its telemetry. It can also download the parts of the Android SDK that the template needs, and it writes `local.properties`, which Git ignores. In version 1.1, a test of the template sometimes fails because it depends on the timing of two threads. koder does not change the code of a template, and its own test replaces that file.
- **iOS** has no `koder new`. `xcodebuild` cannot create a project, and tools such as XcodeGen and Tuist are not from Apple. koder explains the steps in Xcode, and `koder add` works with the result. A project of Xcode only for macOS, or without Swift, gets its commands but not these conventions.
- **Swift Package** uses `swift package init`. A `Package.swift` next to a `package.json` is the native part of an npm package, so it does not count.
- Xcode has an official MCP server, `xcrun mcpbridge`. It answers only while Xcode is open and allows it in its settings, so koder mentions it and does not configure it. Android has none: its command-line tool does that work.
- NativeScript was left out. It has an official generator and official skills, but nobody asked for it, and each preset has a cost. One file would add it.
- The application id is `com.example.*`. The stores refuse it, so nobody publishes with a name that koder invented.

The skills left out:

- Android publishes 46. koder installs the ones that most apps need: its command-line tool, tests, navigation, screens of any size, edge to edge, performance of Compose and permissions.
- Apple ships its skills inside Xcode and not in a repository, so `npx skills` cannot install them. In [a session of WWDC26](https://developer.apple.com/videos/play/wwdc2026/269/) it presents two about SwiftUI for Xcode 27, and the command that exports them: `xcrun agent skills export`. In Xcode 26 the command is `xcrun mcpbridge run-agent skills export`, and Xcode must be open. koder writes both in the instructions of iOS and Swift packages, and never runs them.
- We could not export those skills ourselves: the computer of this review has Xcode 26.6. There we only read the help of the command, so the one of Xcode 27 comes from Apple's session, and we have not seen the exported files.
- Some repositories of Apple have skills about one framework, such as the utilities of Foundation Models. koder does not install them.
- The React Native community publishes two, both about migrations. `npx skills` 1 also fails to read that repository.
- The Capacitor team publishes four, about writing plugins, migrations and a service of OutSystems. None helps to build an app.
- Kotlin publishes mostly migrations. koder installs only the one about slow builds for iOS.

A mobile app is signed, and losing or leaking the key is hard to repair. koder adds keystores, certificates, provisioning profiles and `local.properties` to `.gitignore` in every mobile preset, also in Expo. `koder doctor` reports the ones that Git does not ignore, and an environment file only when it has what looks like a credential. It reads the `.gitignore` files of `android/` and `ios/` too. `debug.keystore` is public, so it is accepted. The files of Firebase have no secrets according to its documentation, so they are only a note without penalty.

## The menu

`koder` without a command opens a menu. It only starts the same commands, so everything still works from a script.

- It opens only with a terminal on both sides and without the `CI` variable. In any other case, and with `--yes`, koder prints the help and exits with 0. It never waits for an answer that cannot come.
- It reads the folder and runs the rules of `koder doctor`, which only read files, to select the most useful action: `new` without a project, `add` without the harness, and `doctor` with it. The home folder is never a project, because the personal settings of the agents live there.
- Esc goes back to the menu, and Ctrl+C exits with 130. Every question comes before the first write, so neither leaves work half done.
- `koder new` shows its commands and asks for a confirmation when there is a terminal, as `koder add` already did.

## Choosing skills

koder installs a short, fixed list for each framework. `koder skills`, or `--pick-skills` in `new` and `add`, is the optional way to change it.

- The selector shows only the official sources that the project can use. There is no catalog of other sources, for the reason above.
- It reads each source with `npx skills add <source> --list`, so koder does not repeat how skills are found. That command has no JSON output, so koder reads its text. A test runs it on the real repository, to notice a change of format.
- `--full-depth` is there because of Laravel. Without it, the list shows one skill for the maintainers of Boost and hides `laravel-best-practices`. For the other sources the result is the same.
- If a source cannot be read, koder says so and keeps the last choice of that source, or its own list.
- The choice is saved as `skills.chosen` in `.koder/harness.json`. `koder add` follows it, and `koder doctor` accepts it, even when it is empty. Until someone chooses, a project follows the list of koder, including its later changes.
- koder does not delete a skill that is no longer chosen. It shows the command that does.
- `npx skills add --yes` replaces a skill with the same name without a warning. koder leaves out the ones that exist but are not in its manifest or in `skills-lock.json` with the official source.
- In `koder new`, the selector opens before the generator runs.

## Harness files that Git ignores

The `.gitignore` of a new Laravel application ignores `/.codex` and `/.cursor/`, which Laravel Boost can generate again on each computer. The roles that koder writes there would never reach the team. `koder add`, `koder new` and `koder doctor` say which line does it. They do not change it, since the file belongs to the user and ignoring those folders can be on purpose.

## Generators

- `nest new` runs with `--no-observe`, because that option adds a hosted telemetry service. It also runs with `--skip-skills`, since koder installs the same skills for every chosen agent.
- `create-next-app` runs with `--no-agent-feedback`.
- The Next.js skills that migrate an app to Cache Components or Partial Prefetching are not installed. That is a decision of the team.
- FastAPI uses `fastapi-new`, from the FastAPI organization. It runs the steps of the official tutorial (`uv init --bare` and `uv add "fastapi[standard]"`) and adds the first `main.py`. It always installs the dependencies.
- Django uses `django-admin startproject`, and then `uv init` and `uv add`, because the official command creates no list of dependencies. The project package is called `config`, since a name such as `my-app` is not a valid Python module.
- Neither of them sets up a linter, and FastAPI sets up no tests. koder does not add them, and `koder doctor` points it out.
- Go has no project generator and no dominant framework, so the preset covers any module. `koder new go` follows the official tutorial: `go mod init`, and then the `main.go` of its first example. This is the only file of application code that koder writes. `gonew` was left out because the Go team calls it experimental.
- Laravel uses `composer create-project laravel/laravel`, which needs only PHP and Composer. The newer `laravel new` needs one more program and creates the same application.
- Rails uses `rails new` with its own defaults. Those defaults include a GitHub workflow, which belongs to Rails and not to koder.
- Spring Boot uses Spring Initializr through the `curl` command that the service documents, joined to `tar`. The service receives the name of the project. Java is needed to build the project but not to create it.
- Laravel Boost has an MCP server that lives inside the application, so koder does not configure it. `php artisan boost:install` does, and it respects the text around its own block in `AGENTS.md`.
- `create-vite` can install dependencies only together with starting the dev server, so koder leaves the install to the user and shows it as the next step. `koder new --install` runs it, at the end, so that a failed install does not leave the project without the harness. `.koder/harness.json` keeps the chosen package manager until there is a lockfile.
- `ng new --ai-config` writes the same rules once per agent: in `AGENTS.md` for Codex and Cursor, in `CLAUDE.md` for Claude Code and in `.gemini/GEMINI.md` for Gemini CLI. Every agent loads `AGENTS.md`, so koder never asks for the other copies, and the rules are never loaded twice. Each value also adds the MCP server of Angular to a file of its program. Without Codex or Cursor, koder uses the value of VS Code, which writes `AGENTS.md` and `.vscode/mcp.json`: Angular creates `.vscode/` anyway, and the other two would leave the folder of an agent that nobody chose.
- npm refuses to run in a project whose `devEngines` requires another package manager, and that includes `npx`. koder adds `--force` to `npx skills` only there.
- Astro installs with the package manager that started it, so koder runs `create-astro` with the chosen one, for example with `pnpm dlx`.
- `sv create` adds ESLint and Vitest, but not Prettier. Its `lint` script would run Prettier on every file, and fail on the Markdown of skills and agents.
- The generators of Nuxt and Astro create a Git repository even inside another one, so that step is off.
- `create-expo-app` has no option to turn off its telemetry, so koder sets `EXPO_NO_TELEMETRY=1` for that command and shows it.
- The MCP server of Expo needs an account, and its EAS skills use a hosted service. koder installs neither. The generator enables the official Expo plugin in `.claude/settings.json`, and koder keeps that setting.
- The Angular MCP server has no fixed version, as in its documentation. npx runs the CLI in `node_modules`, which the lockfile already pins.
- The generators run at `@latest` so that new projects start on current versions. `skills` stays on major version 1, and MCP packages have an exact version.

## Typecheck

Plain `tsc --noEmit` can pass without checking anything. The root `tsconfig.json` of Vite and Angular has only references, so React uses `tsc -b --noEmit`. Angular uses `ngc`, which also checks the templates. Expo writes some of its types in a file that Git ignores, so its script creates that file first.

Nuxt and Astro need `vue-tsc` and `@astrojs/check`, which their templates do not include. koder adds the script only when the package is there, because it never installs dependencies. SvelteKit already has a `check` script.

## Dependencies

| Package | Why |
|---|---|
| `@clack/prompts` | Accessible prompts with multiple selection |
| `jsonc-parser` | Edits JSON without losing comments or formatting |
| `smol-toml` | Reads and writes the Codex and Gemini CLI formats |
| `yaml` | Reads and writes frontmatter |
| `ignore` | Applies `.gitignore` rules the way Git does |

Arguments are parsed with `node:util`.

Two tools are only for development. `ajv` checks that the real output of the CLI follows the files in `schemas/`; it supports JSON Schema 2020-12, and writing a validator by hand would prove less. `tsx` runs the TypeScript files in `scripts/`, because Node.js alone does not resolve the `.js` imports of `src/` to their `.ts` files.

## Generated files

The agent guides, the catalog of MCP servers, the examples and the badge come from the code, and a test fails when they are out of date. The guides run each adapter and sort what it writes, so they cannot promise a file that koder does not create. The examples run the CLI on a React project, with `--no-skills`, so `koder add` needs no network.

## Search for credentials

CI runs [gitleaks](https://github.com/gitleaks/gitleaks) on the whole history. `gitleaks-action` needs a license in organizations, so `scripts/gitleaks.sh` downloads a fixed version of the program, which is MIT, and compares its checksum first. The allowlist covers only the short hashes of two files, and a test checks that a credential in those files is still found.

## koder on its own repository

CI runs `koder doctor --min-score 95` here. The score is 100 today. The margin allows one small warning, such as a harness file that is older than `harness/`, but not a real problem.

## Private names

The harness started as internal templates. `test/unit/privacy.test.ts` looks for private names in every file. The names are stored as short hashes so that the test does not publish them. A hash of a short word can be guessed, so this prevents mistakes but does not protect a secret.
