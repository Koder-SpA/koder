import type { McpServer } from '../harness/types.js'

/**
 * The official MCP servers that koder knows. Each one is published by the project or the company that it is about.
 * They were checked on December 26, 2026, without any account: see docs/decisions.md for the method and for the ones left out.
 */

export const CATEGORIES = {
  framework: 'Frameworks and languages',
  browser: 'Browser and tests',
  hosting: 'Hosting and cloud',
  data: 'Databases',
  code: 'Code and delivery',
  monitoring: 'Errors and metrics',
  team: 'Work and design',
  business: 'Payments, email and content',
} as const
export type Category = keyof typeof CATEGORIES

export type CatalogEntry = {
  /** The name to type, and the key in the files of the agents. */
  id: string
  /** Who publishes it. */
  publisher: string
  /** What an agent does with it. */
  purpose: string
  category: Category
  server: { url: string } | { command: string; args: string[] }
  /** The agent asks the user to sign in. koder never asks for keys or tokens, and never writes them. */
  account: boolean
  /** `experimental` when its authors call it experimental, beta or preview. */
  status: 'stable' | 'experimental'
  /** Ids of the presets that it is about. Empty when it is useful in any project. */
  frameworks: string[]
  /** Official page that documents it. */
  docs: string
  /** What the user must know before adding it. */
  note?: string
}

const MANUAL_SIGN_IN = 'It does not let every agent sign in on its own. Read its page before you add it.'
const npx = (...args: string[]): CatalogEntry['server'] => ({ command: 'npx', args: ['-y', ...args] })

const framework = (entry: Omit<CatalogEntry, 'category' | 'account' | 'status'> & Partial<CatalogEntry>): CatalogEntry => ({ category: 'framework', account: false, status: 'stable', ...entry })
const service = (category: Category, entry: Omit<CatalogEntry, 'category' | 'account' | 'status' | 'frameworks'> & Partial<CatalogEntry>): CatalogEntry => ({ category, account: true, status: 'stable', frameworks: [], ...entry })

export const CATALOG: CatalogEntry[] = [
  framework({ id: 'context7', publisher: 'Upstash', purpose: 'Documentation of most libraries', server: { url: 'https://mcp.context7.com/mcp' }, frameworks: [], docs: 'https://context7.com/docs/resources/all-clients' }),
  // Pinned so that a new release never runs on a developer machine without a review.
  framework({ id: 'next-devtools', publisher: 'Vercel', purpose: 'Errors, routes and logs of the running app', server: npx('next-devtools-mcp@0.4.2'), frameworks: ['nextjs'], docs: 'https://nextjs.org/docs/app/guides/mcp' }),
  // Without a version, as in its documentation: npx runs the CLI that the lockfile of the project pins.
  framework({ id: 'angular-cli', publisher: 'Angular', purpose: 'Documentation, best practices and commands of the project', server: npx('@angular/cli', 'mcp'), frameworks: ['angular'], docs: 'https://angular.dev/ai/mcp' }),
  framework({ id: 'nuxt', publisher: 'Nuxt', purpose: 'Documentation, modules and errors of Nuxt', server: { url: 'https://nuxt.com/mcp' }, frameworks: ['nuxt'], docs: 'https://nuxt.com/docs/4.x/guide/ai/mcp' }),
  framework({ id: 'nuxt-ui', publisher: 'Nuxt', purpose: 'Components, examples and templates of Nuxt UI', server: { url: 'https://ui.nuxt.com/mcp' }, frameworks: ['nuxt'], docs: 'https://ui.nuxt.com/docs/getting-started/ai/mcp', note: 'Useful only with @nuxt/ui, which also works in Vue without Nuxt.' }),
  framework({ id: 'svelte', publisher: 'Svelte', purpose: 'Documentation, and a check of each component', server: { url: 'https://mcp.svelte.dev/mcp' }, frameworks: ['sveltekit'], docs: 'https://svelte.dev/docs/ai/remote-setup' }),
  framework({ id: 'astro-docs', publisher: 'Astro', purpose: 'Documentation of Astro', server: { url: 'https://mcp.docs.astro.build/mcp' }, frameworks: ['astro'], docs: 'https://docs.astro.build/en/guides/build-with-ai/' }),
  framework({ id: 'expo', publisher: 'Expo', purpose: 'Documentation, builds and submissions', server: { url: 'https://mcp.expo.dev/mcp' }, account: true, frameworks: ['expo'], docs: 'https://docs.expo.dev/mcp/' }),
  framework({ id: 'dart', publisher: 'Dart', purpose: 'Analysis, tests and errors of the running app', server: { command: 'dart', args: ['mcp-server'] }, frameworks: ['flutter'], docs: 'https://docs.flutter.dev/ai/get-started', note: 'It comes with the Dart SDK.' }),
  framework({ id: 'laravel-docs', publisher: 'Laravel', purpose: 'Documentation of Laravel and its products', server: { url: 'https://laravel.com/mcp' }, frameworks: ['laravel'], docs: 'https://laravel.com/.well-known/agent-skills/laravel-docs/SKILL.md' }),
  framework({ id: 'laravel-boost', publisher: 'Laravel', purpose: 'Database, logs and documentation of the project', server: { command: 'php', args: ['artisan', 'boost:mcp'] }, frameworks: ['laravel'], docs: 'https://laravel.com/docs/boost', note: 'It needs the package laravel/boost in the project.' }),
  framework({ id: 'kotlinlang', publisher: 'Kotlin', purpose: 'Documentation of the language', server: { url: 'https://mcp.kotlinlang.org/mcp' }, frameworks: ['kotlin-multiplatform', 'android-kotlin'], docs: 'https://github.com/Kotlin/kotlin-agent-skills' }),
  framework({ id: 'klibs', publisher: 'JetBrains', purpose: 'Search of multiplatform libraries', server: { url: 'https://api.klibs.io/mcp' }, frameworks: ['kotlin-multiplatform'], docs: 'https://kotlinlang.org/docs/ai-for-development.html' }),
  framework({ id: 'google-developer-knowledge', publisher: 'Google', purpose: 'Documentation of Android, Firebase and Google Cloud', server: { url: 'https://developerknowledge.googleapis.com/mcp' }, frameworks: ['android-kotlin'], docs: 'https://developers.google.com/knowledge/mcp', note: 'It works without a key to try it. Google recommends a key for regular use, in your own settings and never in the repository.' }),
  framework({ id: 'microsoft-learn', publisher: 'Microsoft', purpose: 'Documentation of .NET, Azure and the rest of Microsoft', server: { url: 'https://learn.microsoft.com/api/mcp' }, frameworks: ['dotnet-maui'], docs: 'https://learn.microsoft.com/en-us/training/support/mcp' }),
  framework({ id: 'nuget', publisher: 'Microsoft', purpose: 'Versions and updates of packages', server: { command: 'dnx', args: ['NuGet.Mcp.Server@1.4.23', '--yes'] }, frameworks: ['dotnet-maui'], docs: 'https://learn.microsoft.com/en-us/nuget/concepts/nuget-mcp-server', note: 'It needs the SDK of .NET 10 or later.' }),
  framework({ id: 'xcode', publisher: 'Apple', purpose: 'Builds, tests and previews of the open project', server: { command: 'xcrun', args: ['mcpbridge'] }, frameworks: ['swift-ios', 'swift-package'], docs: 'https://developer.apple.com/documentation/xcode/giving-external-agents-access-to-xcode', note: 'It works only while Xcode is open and allows it in its settings.' }),
  framework({ id: 'gopls', publisher: 'Go', purpose: 'Symbols, references and errors of the module', server: { command: 'gopls', args: ['mcp'] }, status: 'experimental', frameworks: ['go'], docs: 'https://go.dev/gopls/features/mcp', note: 'It needs gopls, which does not come with Go.' }),

  service('browser', { id: 'playwright', publisher: 'Microsoft', purpose: 'A browser that the agent controls', server: npx('@playwright/mcp@0.0.88'), account: false, docs: 'https://github.com/microsoft/playwright-mcp' }),
  // Both options turn off what it sends to Google by default.
  service('browser', { id: 'chrome-devtools', publisher: 'Google', purpose: 'Console, network and performance of a page in Chrome', server: npx('chrome-devtools-mcp@1.17.0', '--no-usage-statistics', '--no-performance-crux'), account: false, docs: 'https://github.com/ChromeDevTools/chrome-devtools-mcp' }),

  service('hosting', { id: 'vercel', publisher: 'Vercel', purpose: 'Projects, deployments and logs', server: { url: 'https://mcp.vercel.com' }, docs: 'https://vercel.com/docs/agent-resources/vercel-mcp' }),
  service('hosting', { id: 'netlify', publisher: 'Netlify', purpose: 'Projects and deployments', server: { url: 'https://mcp.netlify.com/mcp' }, docs: 'https://docs.netlify.com/build/build-with-ai/netlify-mcp-server/' }),
  service('hosting', { id: 'render', publisher: 'Render', purpose: 'Services, databases and logs', server: { url: 'https://mcp.render.com/mcp' }, docs: 'https://render.com/docs/mcp-server', note: MANUAL_SIGN_IN }),
  service('hosting', { id: 'railway', publisher: 'Railway', purpose: 'Projects, services and logs', server: { url: 'https://mcp.railway.com/' }, docs: 'https://docs.railway.com/ai/mcp-server' }),
  service('hosting', { id: 'laravel-cloud', publisher: 'Laravel', purpose: 'Applications and environments', server: { url: 'https://cloud.laravel.com/mcp' }, frameworks: ['laravel'], docs: 'https://laravel.com/cloud/docs/mcp-server' }),
  service('hosting', { id: 'cloudflare', publisher: 'Cloudflare', purpose: 'The whole API of Cloudflare', server: { url: 'https://mcp.cloudflare.com/mcp' }, docs: 'https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/' }),
  service('hosting', { id: 'cloudflare-docs', publisher: 'Cloudflare', purpose: 'Documentation of Cloudflare', server: { url: 'https://docs.mcp.cloudflare.com/mcp' }, account: false, docs: 'https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/' }),
  service('hosting', { id: 'aws-knowledge', publisher: 'AWS', purpose: 'Documentation and regions of AWS', server: { url: 'https://knowledge-mcp.global.api.aws' }, account: false, docs: 'https://awslabs.github.io/mcp/servers/aws-knowledge-mcp-server' }),
  service('hosting', { id: 'firebase', publisher: 'Google', purpose: 'Projects, data and rules of Firebase', server: npx('firebase-tools@16.0.1', 'mcp'), docs: 'https://firebase.google.com/docs/ai-assistance/mcp-server', note: 'It uses the session of the Firebase CLI on your computer.' }),
  service('hosting', { id: 'azure', publisher: 'Microsoft', purpose: 'Resources of Azure', server: npx('@azure/mcp@4.0.0-beta.14', 'server', 'start'), status: 'experimental', docs: 'https://learn.microsoft.com/en-us/azure/developer/azure-mcp-server/get-started', note: 'It uses the session of the Azure CLI on your computer.' }),

  service('data', { id: 'supabase', publisher: 'Supabase', purpose: 'Database, migrations and logs', server: { url: 'https://mcp.supabase.com/mcp' }, docs: 'https://supabase.com/docs/guides/ai-tools/mcp' }),
  service('data', { id: 'neon', publisher: 'Neon', purpose: 'Projects, branches and queries of Postgres', server: { url: 'https://mcp.neon.tech/mcp' }, docs: 'https://neon.com/docs/ai/neon-mcp-server' }),
  service('data', { id: 'prisma', publisher: 'Prisma', purpose: 'Databases of Prisma Postgres', server: { url: 'https://mcp.prisma.io/mcp' }, docs: 'https://www.prisma.io/docs/ai/tools/mcp-server' }),
  service('data', { id: 'planetscale', publisher: 'PlanetScale', purpose: 'Databases, branches and queries', server: { url: 'https://mcp.pscale.dev/mcp' }, docs: 'https://planetscale.com/docs/mcp-server' }),

  service('code', { id: 'github', publisher: 'GitHub', purpose: 'Repositories, issues, pull requests and Actions', server: { url: 'https://api.githubcopilot.com/mcp/' }, docs: 'https://github.com/github/github-mcp-server', note: MANUAL_SIGN_IN }),
  service('code', { id: 'gitlab', publisher: 'GitLab', purpose: 'Projects, issues, merge requests and pipelines', server: { url: 'https://gitlab.com/api/v4/mcp' }, docs: 'https://docs.gitlab.com/user/model_context_protocol/mcp_server/' }),
  service('code', { id: 'hugging-face', publisher: 'Hugging Face', purpose: 'Models, datasets and Spaces', server: { url: 'https://huggingface.co/mcp' }, account: false, docs: 'https://huggingface.co/docs/hub/agents-mcp', note: 'Without an account it has fewer tools.' }),

  service('monitoring', { id: 'sentry', publisher: 'Sentry', purpose: 'Errors, traces and releases', server: { url: 'https://mcp.sentry.dev/mcp' }, docs: 'https://mcp.sentry.dev/' }),
  service('monitoring', { id: 'posthog', publisher: 'PostHog', purpose: 'Analytics, flags and experiments', server: { url: 'https://mcp.posthog.com/mcp' }, docs: 'https://posthog.com/docs/model-context-protocol' }),
  service('monitoring', { id: 'grafana', publisher: 'Grafana', purpose: 'Dashboards, metrics and alerts of Grafana Cloud', server: { url: 'https://mcp.grafana.com/mcp' }, docs: 'https://github.com/grafana/mcp-grafana' }),
  service('monitoring', { id: 'laravel-nightwatch', publisher: 'Laravel', purpose: 'Errors and performance of Laravel', server: { url: 'https://nightwatch.laravel.com/mcp' }, frameworks: ['laravel'], docs: 'https://nightwatch.laravel.com/docs/mcp-server' }),

  service('team', { id: 'figma', publisher: 'Figma', purpose: 'Designs, components and variables', server: { url: 'https://mcp.figma.com/mcp' }, docs: 'https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/', note: 'Figma accepts only the agents of its own catalog, such as Claude Code and Cursor.' }),
  service('team', { id: 'linear', publisher: 'Linear', purpose: 'Issues, projects and cycles', server: { url: 'https://mcp.linear.app/mcp' }, docs: 'https://linear.app/docs/mcp' }),
  service('team', { id: 'notion', publisher: 'Notion', purpose: 'Pages and databases', server: { url: 'https://mcp.notion.com/mcp' }, docs: 'https://developers.notion.com/guides/mcp/get-started-with-mcp' }),
  service('team', { id: 'slack', publisher: 'Slack', purpose: 'Messages, channels and canvases', server: { url: 'https://mcp.slack.com/mcp' }, docs: 'https://docs.slack.dev/ai/slack-mcp-server/', note: MANUAL_SIGN_IN }),

  service('business', { id: 'stripe', publisher: 'Stripe', purpose: 'Customers, payments and documentation', server: { url: 'https://mcp.stripe.com' }, status: 'experimental', docs: 'https://docs.stripe.com/mcp', note: 'Stripe calls it a public preview. Sign in to a sandbox, not to your real account.' }),
  service('business', { id: 'paypal', publisher: 'PayPal', purpose: 'Invoices, orders and payments', server: { url: 'https://mcp.paypal.com/mcp' }, docs: 'https://developer.paypal.com/ai-tools/mcp-server' }),
  service('business', { id: 'resend', publisher: 'Resend', purpose: 'Emails, domains and contacts', server: { url: 'https://mcp.resend.com/mcp' }, docs: 'https://resend.com/docs/mcp-server' }),
  service('business', { id: 'clerk', publisher: 'Clerk', purpose: 'Users, organizations and examples of code', server: { url: 'https://mcp.clerk.com/mcp' }, docs: 'https://clerk.com/docs/guides/ai/mcp/clerk-mcp-server' }),
  service('business', { id: 'sanity', publisher: 'Sanity', purpose: 'Content, schemas and datasets', server: { url: 'https://mcp.sanity.io' }, docs: 'https://www.sanity.io/docs/ai/mcp-server' }),
]

export const findEntry = (id: string): CatalogEntry | undefined => CATALOG.find((entry) => entry.id === id)

/** The entries with these ids, ready for an adapter. An id that is not in the catalog is a mistake in the code. */
export function catalogServers(...ids: string[]): McpServer[] {
  return ids.map((id) => {
    const entry = findEntry(id)
    if (!entry) throw new Error(`The catalog of MCP servers has no "${id}"`)
    return { name: entry.id, ...entry.server }
  })
}

/** Remote servers answer over HTTP, and local ones are programs that the agent starts. */
export const transportOf = ({ server }: CatalogEntry): 'http' | 'stdio' => ('url' in server ? 'http' : 'stdio')
export const addressOf = ({ server }: CatalogEntry): string => ('url' in server ? server.url : [server.command, ...server.args].join(' '))
