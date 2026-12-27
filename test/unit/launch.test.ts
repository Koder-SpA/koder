import { symlinkSync } from 'node:fs'
import { delimiter, join } from 'node:path'
import { expect, it } from 'vitest'
import { koder, koderResult } from '../../scripts/generated.js'
import { koderCommand } from '../../src/lib/package-info.js'
import { tempProject } from '../helpers.js'

/** A computer with koder in each of these folders, and what koder says when it starts from the first one. */
function commandFrom(folder: string, bins: string[]): string {
  const script = `${folder}/node_modules/koder-cli/dist/cli.js`
  const root = tempProject({ [script]: '', ...Object.fromEntries(bins.map((bin) => [`${bin}/koder`, ''])) })
  return koderCommand('add', { script: join(root, script), path: bins.map((bin) => join(root, bin)).join(delimiter) })
}

it.each([
  ['npx', '.npm/_npx/3f2a', '.npm/_npx/3f2a/node_modules/.bin'],
  ['pnpm dlx', 'pnpm/dlx/3f2a/1', 'pnpm/dlx/3f2a/1/node_modules/.bin'],
  ['yarn dlx', 'xfs-1/dlx-42', 'xfs-1/dlx-42/node_modules/.bin'],
  ['bunx', 'tmp/bunx-501-koder-cli@latest', 'tmp/bunx-501-koder-cli@latest/node_modules/.bin'],
  ['a dependency of the project', 'app', 'app/node_modules/.bin'],
])('names npx when koder runs from %s', (_, folder, bin) => {
  expect(commandFrom(folder, [bin])).toBe('npx koder-cli add')
})

it('names npx when it runs with npx, even if another koder is installed', () => {
  expect(commandFrom('.npm/_npx/3f2a', ['.npm/_npx/3f2a/node_modules/.bin', 'usr/bin'])).toBe('npx koder-cli add')
})

it('names koder when it is installed, also through the link that npm creates', () => {
  expect(commandFrom('usr/lib', ['usr/bin'])).toBe('koder add')
  const root = tempProject({ 'lib/node_modules/koder-cli/dist/cli.js': '', 'bin/other': '' })
  symlinkSync('../lib/node_modules/koder-cli/dist/cli.js', join(root, 'bin/koder'))
  expect(koderCommand('', { script: join(root, 'bin/koder'), path: join(root, 'bin') })).toBe('koder')
})

it('uses that form in the messages of the real CLI', () => {
  const cwd = tempProject({ 'package.json': '{"name":"my-app"}' })
  expect(koder(['mcp', 'list', 'nextjs'], cwd)).toContain('To add some: npx koder-cli mcp add <name...>')
  expect(koder(['doctor'], cwd)).toContain('Run "npx koder-cli add"')
  expect(koderResult(['nope'], cwd).stderr).toContain('Run "npx koder-cli --help"')
})
