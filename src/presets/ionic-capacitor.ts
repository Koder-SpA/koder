import type { Project } from '../lib/project.js'
import { applicationId } from './mobile.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

const IONIC = ['@ionic/react', '@ionic/angular', '@ionic/vue']
/** They have their own conventions, which matter more than the ones of the native shell. */
const META_FRAMEWORKS = ['next', 'nuxt', '@sveltejs/kit', 'astro', 'expo']

const usesIonic = ({ dependencies }: Project): boolean => IONIC.some((name) => dependencies.has(name))
const usesCapacitor = (project: Project): boolean =>
  project.dependencies.has('@capacitor/core') && ['ts', 'js', 'json'].some((extension) => project.exists(`capacitor.config.${extension}`))

export const ionicCapacitor: Preset = {
  id: 'ionic-capacitor',
  name: 'Ionic (Capacitor)',
  // An Angular project that only adds Capacitor is still an Angular project.
  detect: (project) =>
    !META_FRAMEWORKS.some((name) => project.dependencies.has(name)) &&
    (usesIonic(project) || (usesCapacitor(project) && !project.dependencies.has('@angular/core'))),
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'ionic'],
  mcp: [],
  // The Capacitor team publishes skills to write plugins and to migrate, and none to build an app.
  skills: NODE_SKILLS,
  typecheck: 'tsc --noEmit',
  typecheckNeeds: {
    met: ({ dependencies }) => dependencies.has('react'),
    fix: 'Add a "typecheck" script that also checks the templates: "vue-tsc --noEmit" in Vue, or "ngc --noEmit -p tsconfig.app.json" in Angular.',
  },
  packageManagers: ['npm'],
  // `--no-deps` leaves some of the packages installed and an outdated lockfile.
  alwaysInstalls: true,
  // Without --no-interactive it asks to create an account, and --confirm would say yes.
  generator: ({ name, cwd }) => ({
    command: 'npx',
    args: ['--yes', '@ionic/cli@latest', 'start', name, 'blank', '--type=react', '--capacitor', `--package-id=${applicationId(name)}`, '--no-git', '--no-interactive'],
    cwd,
    // The CLI has no option to turn off its telemetry, but it sends none in CI.
    env: { CI: '1' },
  }),
}
