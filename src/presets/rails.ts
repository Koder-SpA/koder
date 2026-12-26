import { readGems } from '../ecosystems/ruby.js'
import type { Preset } from './types.js'

export const rails: Preset = {
  id: 'rails',
  name: 'Ruby on Rails',
  // An engine or a gem can depend on Rails, but only an application has this file.
  detect: (project) => project.exists('config/application.rb') && readGems(project).has('rails'),
  ecosystem: 'ruby',
  tasks: (project) => {
    const rspec = [...readGems(project)].some((gem) => gem.startsWith('rspec'))
    return {
      dev: project.exists('bin/dev') ? ['bin/dev'] : ['bin/rails', 'server'],
      ...(project.exists('bin/rubocop') ? { lint: ['bin/rubocop'] } : {}),
      ...(rspec ? {} : { test: ['bin/rails', 'test'] }),
    }
  },
  frontend: false,
  rules: ['testing', 'rails'],
  mcp: [],
  // The Rails team publishes no skills, and no other set has a clear reference behind it.
  skills: null,
  requires: [
    {
      name: 'Rails',
      version: ['rails', '--version'],
      // macOS ships a `rails` that answers "Rails is not currently installed" and exits with 0.
      matches: /^Rails \d/m,
      install: 'https://guides.rubyonrails.org/install_ruby_on_rails.html',
    },
  ],
  generator: ({ name, cwd, skipInstall }) => ({ command: 'rails', args: ['new', name, ...(skipInstall ? ['--skip-bundle'] : [])], cwd }),
}
