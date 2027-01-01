import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { formatCommand, runCommand } from '../../src/lib/exec.js'
import { inspect } from '../generate.js'
import { tempDir } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

const LARAVEL = { artisan: '', 'composer.json': '{"require":{"laravel/framework":"^13"},"require-dev":{"laravel/pint":"^1","phpunit/phpunit":"^12"},"scripts":{"dev":"x","test":"x"}}' }
const RAILS = { 'config/application.rb': '', Gemfile: 'gem "rails", "~> 8.1"\n  gem "rubocop-rails-omakase", require: false\n', 'bin/dev': '', 'bin/rubocop': '' }
const ASSETS = { 'package.json': '{"scripts":{"build":"vite build"},"devDependencies":{"vite":"8","react":"19","typescript":"6"}}' }

describe('detection', () => {
  it('finds Laravel, also with a frontend in React', () => {
    const expected = { id: 'laravel', commands: ['composer install', 'composer dev', 'vendor/bin/pint --test', 'composer test'] }
    expect(inspect(LARAVEL)).toEqual(expected)
    expect(inspect({ ...LARAVEL, ...ASSETS })).toEqual(expected)
    expect(inspect({ artisan: '', 'composer.json': '{"require":{"laravel/framework":"^13"}}' }).commands).toEqual(['composer install', 'php artisan serve', 'php artisan test'])
  })

  it('finds Rails, with Minitest or RSpec', () => {
    expect(inspect({ ...RAILS, ...ASSETS })).toEqual({ id: 'rails', commands: ['bundle install', 'bin/dev', 'bin/rubocop', 'bin/rails test'] })
    expect(inspect({ ...RAILS, Gemfile: `${RAILS.Gemfile}gem 'rspec-rails'\n` }).commands).toContain('bundle exec rspec')
  })

  it('finds Spring Boot, with Gradle or Maven', () => {
    expect(inspect({ 'build.gradle': "id 'org.springframework.boot' version '4.2.1'", gradlew: '' })).toEqual({
      id: 'spring-boot',
      commands: ['./gradlew bootRun', './gradlew test', './gradlew build'],
    })
    expect(inspect({ 'pom.xml': '<groupId>org.springframework.boot</groupId>', ...ASSETS })).toEqual({
      id: 'spring-boot',
      commands: ['mvn spring-boot:run', 'mvn test', 'mvn package'],
    })
  })

  it('does not take a package or a plain project for an application', () => {
    expect(inspect({ 'composer.json': LARAVEL['composer.json'] }).id).toBe('generic')
    expect(inspect({ Gemfile: 'gem "rails"\n' }).id).toBe('generic')
    expect(inspect({ 'pom.xml': '<project/>' }).id).toBe('generic')
  })
})

describe('commands joined with a pipe', () => {
  const node = (code: string): string[] => ['-e', code]

  it('are shown whole and fail when either side fails', async () => {
    const cwd = tempDir()
    const base = { command: 'node', cwd }
    const check = 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>process.exit(t==="hi"?0:4))'
    expect(await runCommand({ ...base, args: node('process.stdout.write("hi")'), pipeTo: ['node', ...node(check)] })).toBe(0)
    expect(await runCommand({ ...base, args: node('process.stdout.write("no")'), pipeTo: ['node', ...node(check)] })).toBe(4)
    expect(await runCommand({ ...base, args: node('process.stdout.write("hi");process.exitCode=3'), pipeTo: ['node', ...node(check)] })).toBe(3)
    // On Windows the shell starts, says that the program does not exist and fails.
    const missing = runCommand({ ...base, args: node(''), pipeTo: ['koder-no-such-program'] })
    await (process.platform === 'win32' ? expect(missing).resolves.toBe(1) : expect(missing).rejects.toThrow(/ENOENT/))
    expect(formatCommand({ command: 'curl', args: ['-d', 'a=b', 'https://x.dev'], pipeTo: ['tar', '-xzf', '-'] })).toBe('curl -d a=b https://x.dev | tar -xzf -')
  })
})

describe('without the tools of the language', () => {
  it.each([
    ['laravel', ['PHP: https://', 'Composer: https://']],
    ['rails', ['Rails: https://']],
  ])('koder new %s says where to get them', async (framework, expected) => {
    const answer = 'Rails is not currently installed on this system.'
    const attempt = create({ framework, name: 'x', cwd: tempDir(), yes: true, dryRun: false, skills: false, skipInstall: true, run: async () => 0, probe: () => answer })
    const error = await attempt.catch((reason: Error) => reason.message)
    for (const text of expected) expect(error).toContain(text)
  })
})
