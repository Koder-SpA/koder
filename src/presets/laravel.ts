import { readComposer } from '../ecosystems/php.js'
import { catalogServers } from '../mcp/catalog.js'
import type { Preset } from './types.js'

export const laravel: Preset = {
  id: 'laravel',
  name: 'Laravel',
  // A package for Laravel also depends on the framework, but only an application has `artisan`.
  detect: (project) => project.exists('artisan') && readComposer(project).dependencies.has('laravel/framework'),
  ecosystem: 'php',
  tasks: (project) => {
    const { scripts } = readComposer(project)
    return {
      dev: scripts.has('dev') ? ['composer', 'dev'] : ['php', 'artisan', 'serve'],
      ...(scripts.has('test') ? {} : { test: ['php', 'artisan', 'test'] }),
    }
  },
  frontend: false,
  rules: ['testing', 'laravel'],
  // This one only searches the documentation. Laravel Boost has another MCP server, but it is a package that the team installs. Its own installer registers it.
  mcp: catalogServers('laravel-docs'),
  skills: [{ source: 'laravel/boost', names: ['laravel-best-practices'], pattern: /^(laravel|livewire|pest)(-|$)/ }],
  requires: [
    { name: 'PHP', version: ['php', '--version'], matches: /^PHP \d/m, install: 'https://laravel.com/docs/installation#installing-php' },
    { name: 'Composer', version: ['composer', '--version', '--no-ansi'], matches: /Composer (version )?\d/, install: 'https://getcomposer.org/download/' },
  ],
  generator: ({ name, cwd, skipInstall }) => ({
    command: 'composer',
    // The scripts of the template need the dependencies, so they are skipped together.
    args: ['create-project', 'laravel/laravel', name, '--prefer-dist', '--no-interaction', ...(skipInstall ? ['--no-install', '--no-scripts'] : [])],
    cwd,
  }),
}
