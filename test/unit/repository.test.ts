import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { packageRoot } from '../../src/lib/package-info.js'
import { read, tempDir, writeFiles } from '../helpers.js'
import { commit, git, GIT, gitRepo } from '../git.js'

/** The protection of this repository. test/integration/protection.test.ts runs the scripts that apply it. */

const root = packageRoot()
const json = (path: string) => JSON.parse(read(root, path))

interface Step { uses?: string; run?: string }
interface Job { name?: string; uses?: string; steps?: Step[]; permissions?: Record<string, string>; environment?: { name: string } }
interface Workflow { on: Record<string, unknown>; permissions?: Record<string, string>; jobs: Record<string, Job> }

const workflowFiles = readdirSync(join(root, '.github/workflows'))
const workflow = (file: string): Workflow => parse(read(root, `.github/workflows/${file}`)) as Workflow

describe('rulesets', () => {
  const main = json('.github/rulesets/main.json')
  const tags = json('.github/rulesets/tags.json')
  const rule = (type: string) => main.rules.find((item: { type: string }) => item.type === type)
  const ADMIN = { actor_id: 5, actor_type: 'RepositoryRole' }

  it('protects main and lets only administrators skip it, and only in a pull request', () => {
    expect(main).toMatchObject({ target: 'branch', enforcement: 'active', conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } } })
    expect(main.bypass_actors).toEqual([{ ...ADMIN, bypass_mode: 'pull_request' }])
    expect(main.rules.map((item: { type: string }) => item.type).sort()).toEqual(['deletion', 'non_fast_forward', 'pull_request', 'required_status_checks'])
    expect(rule('pull_request').parameters).toEqual({
      required_approving_review_count: 1,
      require_code_owner_review: true,
      dismiss_stale_reviews_on_push: true,
      require_last_push_approval: false,
      required_review_thread_resolution: true,
      allowed_merge_methods: ['merge'],
    })
    expect(rule('required_status_checks').parameters.strict_required_status_checks_policy).toBe(true)
  })

  // Jobs that run in every pull request and do not block it. To require one, add it to the ruleset and remove it here.
  const OPTIONAL = ['systems']

  it('requires checks that exist and run in every pull request', () => {
    // A workflow with a filter of paths does not run in every pull request, so requiring it would block the others.
    const always = ({ on }: Workflow): boolean => 'pull_request' in on && !Object.hasOwn(on.pull_request ?? {}, 'paths')
    const jobs = workflowFiles.map(workflow).filter(always).flatMap(({ jobs }) => Object.entries(jobs))
    const names = jobs.map(([id, job]) => job.name ?? id)
    const required = rule('required_status_checks').parameters.required_status_checks
    expect([...required.map((check: { context: string }) => check.context), ...OPTIONAL].sort()).toEqual(names.sort())
    // 15368 is GitHub Actions, so another app cannot report a check with the same name.
    for (const check of required) expect(check.integration_id).toBe(15368)
  })

  it('lets only administrators touch release tags', () => {
    expect(tags).toMatchObject({ target: 'tag', enforcement: 'active', conditions: { ref_name: { include: ['refs/tags/v*'], exclude: [] } } })
    expect(tags.bypass_actors).toEqual([{ ...ADMIN, bypass_mode: 'always' }])
    expect(tags.rules.map((item: { type: string }) => item.type)).toEqual(expect.arrayContaining(['creation', 'update', 'deletion']))
  })
})

describe('CODEOWNERS', () => {
  const lines = read(root, '.github/CODEOWNERS').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => line.split(/\s+/))
  const owner = lines[0]![1]

  it('gives everything to the owner', () => {
    expect(lines[0]).toEqual(['*', expect.stringMatching(/^@[\w-]+$/)])
    for (const [, ...owners] of lines) expect(owners).toEqual([owner])
  })

  it.each([
    '/harness/', '/src/harness/', '/src/agents/', '/src/presets/', '/src/ecosystems/', '/src/lib/exec.ts',
    '/package.json', '/pnpm-lock.yaml', '/.github/', '/scripts/', '/SECURITY.md', '/LICENSE',
  ])('names %s, which exists', (path) => {
    expect(lines.map(([pattern]) => pattern)).toContain(path)
    expect(existsSync(join(root, path))).toBe(true)
  })
})

describe('workflows', () => {
  it.each(workflowFiles)('%s follows the security rules', (file) => {
    const { on, permissions, jobs } = workflow(file)
    expect(on).not.toHaveProperty('pull_request_target')
    expect(on).not.toHaveProperty('workflow_run')
    expect(permissions).toEqual({ contents: 'read' })
    for (const job of Object.values(jobs)) {
      expect(job.permissions).toBeDefined()
      for (const { uses } of [job, ...(job.steps ?? [])]) {
        if (uses && !uses.startsWith('./')) expect(uses).toMatch(/^[\w./-]+@[0-9a-f]{40}$/)
      }
      // Values reach a script only as environment variables, so a title or a branch cannot inject commands.
      for (const { run } of job.steps ?? []) expect(run ?? '').not.toContain('${{')
    }
    // The comment is what a person reads, and Dependabot updates it.
    for (const line of read(root, `.github/workflows/${file}`).split('\n')) {
      if (/uses: [^.]/.test(line)) expect(line).toMatch(/@[0-9a-f]{40} # v\d+\.\d+\.\d+$/)
    }
  })

  it('publishes only from the environment npm, in a job that installs nothing', () => {
    const { on, jobs } = workflow('release.yml')
    expect(on).toEqual({ push: { tags: ['v*'] } })
    const writers = Object.entries(jobs).filter(([, job]) => job.permissions?.['id-token'])
    expect(writers.map(([id]) => id)).toEqual(['publish'])
    const publish = jobs.publish!
    expect(publish.environment?.name).toBe('npm')
    expect(publish.steps!.some(({ uses }) => uses?.startsWith('actions/checkout'))).toBe(false)
    expect(publish.steps!.map(({ run }) => run ?? '').join('\n')).toMatch(/npm publish .*--provenance --access public/)
    expect(read(root, '.github/workflows/release.yml')).not.toMatch(/secrets\.|NODE_AUTH_TOKEN/)
  })
})

// The scripts need bash, and jq in most of them.
describe.skipIf(process.platform === 'win32')('scripts', () => {
  describe('check-dco.sh', () => {
    const OWNER = 'owner@example.com'
    const OUTSIDER = 'outsider@example.com'
    let repo: string
    let base: string

    beforeEach(() => {
      repo = gitRepo()
      base = git(repo, ['rev-parse', 'HEAD'])
      git(repo, ['checkout', '-qb', 'topic'])
    })

    function check(trusted: boolean) {
      const exempt = join(tempDir(), 'exempt.txt')
      writeFileSync(exempt, `# the owner\n${OWNER}\n`)
      const env = { ...process.env, ...GIT, TRUSTED_BRANCH: String(trusted), DCO_EXEMPT_FILE: exempt }
      const { status, stdout, stderr } = spawnSync('bash', [join(root, 'scripts/check-dco.sh'), base, 'HEAD'], { cwd: repo, encoding: 'utf8', env })
      return { status, output: stdout + stderr }
    }

    it('rejects a commit without a signature and explains how to fix it', () => {
      commit(repo, OUTSIDER, 'signed', '-s')
      const unsigned = commit(repo, OUTSIDER, 'unsigned')
      const { status, output } = check(false)
      expect(status).toBe(1)
      expect(output).toMatch(new RegExp(`MISSING\\s+${unsigned.slice(0, 7)}`))
      expect(output).toContain('1 of 2 commits')
      expect(output).toContain('git commit -s')
      expect(output).toContain('git rebase --signoff')
    })

    it('accepts signed commits', () => {
      commit(repo, OUTSIDER, 'one', '-s')
      commit(repo, OUTSIDER, 'two', '-s')
      expect(check(false).status).toBe(0)
    })

    it('rejects the signature of another person, or one outside the last paragraph', () => {
      commit(repo, OUTSIDER, 'one', '-m', `Signed-off-by: Someone <someone@example.com>`)
      commit(repo, OUTSIDER, 'two', '-m', `Signed-off-by: Test <${OUTSIDER}>`, '-m', 'More text.')
      expect(check(false).output).toContain('2 of 2 commits')
    })

    it('exempts the owner only in a branch of this repository', () => {
      commit(repo, OWNER, 'one')
      expect(check(true).status).toBe(0)
      // Anyone can write the address of the owner in a fork.
      expect(check(false).status).toBe(1)
      commit(repo, OUTSIDER, 'two')
      expect(check(true).status).toBe(1)
    })

    it('accepts a merge of main, but not changes hidden in a merge', () => {
      commit(repo, OUTSIDER, 'one', '-s')
      git(repo, ['checkout', '-q', 'main'])
      base = commit(repo, 'first@example.com', 'other')
      git(repo, ['checkout', '-q', 'topic'])
      const identity = ['-c', 'user.name=Test', '-c', `user.email=${OUTSIDER}`]
      git(repo, [...identity, 'merge', '-q', '--no-edit', 'main'])
      expect(check(false)).toMatchObject({ status: 0, output: expect.stringContaining('merge without changes') })
      writeFiles(repo, { hidden: 'x\n' })
      git(repo, ['add', '-A'])
      git(repo, [...identity, 'commit', '-q', '--amend', '--no-edit'])
      expect(check(false).status).toBe(1)
    })

    it('has only noreply addresses in the real list', () => {
      const list = read(root, '.github/dco-exempt-authors.txt').split('\n').filter((line) => line && !line.startsWith('#'))
      expect(list.length).toBeGreaterThan(0)
      for (const address of list) expect(address).toMatch(/^\d+\+[\w[\]-]+@users\.noreply\.github\.com$/)
    })
  })

  describe('check-release.sh', () => {
    const check = (repo: string, tag: string) =>
      spawnSync('bash', [join(root, 'scripts/check-release.sh'), tag], { cwd: repo, encoding: 'utf8', env: { ...process.env, ...GIT, MAIN_REF: 'main' } })

    it('accepts only the version of package.json, in a commit of main', () => {
      const repo = gitRepo()
      writeFiles(repo, { 'package.json': '{"version":"1.2.3"}' })
      commit(repo, 'first@example.com', 'file')
      expect(check(repo, 'v1.2.3').status).toBe(0)
      expect(check(repo, 'v1.2.4')).toMatchObject({ status: 1, stderr: expect.stringContaining('v1.2.3') })
      git(repo, ['checkout', '-qb', 'topic'])
      commit(repo, 'first@example.com', 'later')
      expect(check(repo, 'v1.2.3')).toMatchObject({ status: 1, stderr: expect.stringContaining('not in main') })
    })
  })
})
