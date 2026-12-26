import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

/** These build on React and Vite too, but they render on the server and have their own conventions. */
const META_FRAMEWORKS = ['next', '@react-router/dev', '@remix-run/dev', '@tanstack/react-start', 'astro', 'expo']

export const react: Preset = {
  id: 'react',
  name: 'React (Vite)',
  detect: ({ dependencies }) =>
    dependencies.has('react-dom') &&
    ['vite', '@vitejs/plugin-react', '@vitejs/plugin-react-swc'].some((name) => dependencies.has(name)) &&
    !META_FRAMEWORKS.some((name) => dependencies.has(name)),
  frontend: true,
  rules: ['testing', 'react'],
  mcp: [],
  // React publishes no skills for apps.
  skills: NODE_SKILLS,
  // The root tsconfig.json only has references, so plain `tsc --noEmit` would check nothing.
  typecheck: 'tsc -b --noEmit',
  // create-vite only installs together with starting the dev server, so the user runs the install.
  generator: ({ name, cwd }) => ({
    command: 'npx',
    args: ['--yes', 'create-vite@latest', name, '--template', 'react-ts', '--no-interactive'],
    cwd,
  }),
}
