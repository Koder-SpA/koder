import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'
import { commit, git, GIT, gitRepo } from '../git.js'
import { read, tempDir, writeFiles } from '../helpers.js'

/** Runs the scripts that protect this repository against a fake gh that logs each write. */

const root = packageRoot()
const json = (path: string) => JSON.parse(read(root, path))

// The scripts need bash and jq. Each run starts many processes, so a busy computer needs time.
describe.skipIf(process.platform === 'win32')('with a fake gh', { timeout: 90_000 }, () => {
  let fake: string

  function setUp(repo: Record<string, unknown> = {}, extra: Record<string, unknown> = {}): void {
    fake = tempDir()
    writeFiles(fake, {
      'writes.log': '',
      'state.json': JSON.stringify({
        repo: {
          private: false, permissions: { admin: true }, allow_forking: true, allow_merge_commit: true, allow_squash_merge: true,
          allow_rebase_merge: true, delete_branch_on_merge: false, has_wiki: true, has_discussions: false, security_and_analysis: null, ...repo,
        },
        secrets: 0, rulesets: [], policies: [], environment: null,
        checkRuns: [{ app: { slug: 'github-actions' }, conclusion: 'success', started_at: '2026-01-01' }],
        values: {
          'actions/permissions/workflow': { default_workflow_permissions: 'write', can_approve_pull_request_reviews: true },
          'actions/permissions/fork-pr-contributor-approval': { approval_policy: 'first_time_contributors' },
          'code-scanning/default-setup': { state: 'configured' },
        },
        ...extra,
      }),
    })
  }

  const state = () => JSON.parse(read(fake, 'state.json'))
  const change = (edit: (value: ReturnType<typeof state>) => void): void => {
    const value = state()
    edit(value)
    writeFiles(fake, { 'state.json': JSON.stringify(value) })
  }
  const writes = (): string[] => read(fake, 'writes.log').split('\n').filter(Boolean)

  function run(script: string, args: string[], options: { input?: string; cwd?: string } = {}) {
    const env = { ...process.env, ...GIT, FAKE_GH: fake, LAUNCH_WAIT_SECONDS: '0', PATH: `${join(root, 'test/fixtures/fake-gh')}:${process.env.PATH}` }
    const { status, stdout, stderr } = spawnSync('bash', [script, ...args], { cwd: options.cwd ?? root, encoding: 'utf8', env, input: options.input ?? '' })
    return { status, output: stdout + stderr }
  }
  const protect = (...args: string[]) => run(join(root, 'scripts/protect-repo.sh'), args)

  describe('protect-repo.sh', () => {
    it.each([true, false])('--dry-run writes nothing (private: %s) and prints each ruleset', (isPrivate) => {
      setUp({ private: isPrivate })
      const { status, output } = protect('--dry-run')
      expect(status).toBe(0)
      expect(writes()).toEqual([])
      expect(output).toContain('would run: gh api -X POST repos/Koder-SpA/koder/rulesets')
      expect(output).toContain('"name": "release tags"')
      expect(output).toContain('Nothing was changed')
    })

    it('applies everything, writes nothing the second time, and repairs later changes', () => {
      setUp()
      expect(protect('--check').status).toBe(1)
      expect(writes()).toEqual([])

      expect(protect()).toMatchObject({ status: 0, output: expect.stringContaining('Everything matches.') })
      expect(protect('--check').status).toBe(0)
      const applied = state()
      expect(applied.repo.has_discussions).toBe(true)
      expect(applied.rulesets).toHaveLength(2)
      expect(applied.rulesets[0]).toMatchObject(json('.github/rulesets/main.json'))
      expect(applied.environment.protection_rules[0].reviewers).toEqual([{ type: 'User', reviewer: { id: 42, login: 'owner' } }])
      expect(applied.policies).toMatchObject([{ name: 'v*', type: 'tag' }])
      expect(applied.values['code-scanning/default-setup']).toEqual({ state: 'not-configured' })

      writeFiles(fake, { 'writes.log': '' })
      expect(protect().status).toBe(0)
      expect(writes()).toEqual([])

      // Now someone changes the settings by hand.
      change((value) => {
        value.rulesets[0].bypass_actors.push({ actor_id: 7, actor_type: 'User', bypass_mode: 'always' })
        value.rulesets[1].rules.pop()
        value.policies.push({ id: 9, name: 'main', type: 'branch' })
        value.repo.has_discussions = false
      })
      const { status, output } = protect('--check')
      expect(status).toBe(1)
      expect(output).toContain('4 settings differ')

      writeFiles(fake, { 'writes.log': '' })
      expect(protect().status).toBe(0)
      expect(writes().map((line) => line.replace('repos/Koder-SpA/koder/', ''))).toEqual([
        'PATCH repos/Koder-SpA/koder', 'PUT rulesets/1', 'PUT rulesets/2', 'DELETE environments/npm/deployment-branch-policies/9',
      ])
    })

    it('applies the rest when one setting fails, and reports it', () => {
      setUp({}, { failWrites: ['private-vulnerability-reporting'] })
      const { status, output } = protect()
      expect(status).toBe(1)
      expect(output).toContain('FAILED')
      expect(output).toContain('1 settings differ')
      expect(state().environment).not.toBeNull()
    })

    it('refuses a private repository, and an account that is not an administrator', () => {
      setUp({ private: true })
      expect(protect()).toMatchObject({ status: 2, output: expect.stringContaining('is private') })
      setUp({ permissions: { admin: false } })
      expect(protect()).toMatchObject({ status: 2, output: expect.stringContaining('not an administrator') })
      expect(writes()).toEqual([])
    })
  })

  describe('launch.sh', () => {
    let clone: string
    const launch = (args: string[], input = '') => run(join(clone, 'scripts/launch.sh'), args, { cwd: clone, input })
    const OWNER = '42+owner@users.noreply.github.com'
    const PHRASE = 'make Koder-SpA/koder public\n'

    /** A clone with the files that the script needs and its own origin. */
    beforeEach(() => {
      setUp({ private: true, allow_forking: false })
      clone = gitRepo(OWNER)
      const names = ['SECURITY.md', 'LICENSE', 'package.json', '.github/CODEOWNERS', '.github/rulesets/main.json', '.github/rulesets/tags.json', 'scripts/protect-repo.sh', 'scripts/launch.sh']
      writeFiles(clone, Object.fromEntries(names.map((name) => [name, read(root, name)])))
      commit(clone, OWNER, 'file')
      const origin = tempDir()
      git(origin, ['init', '-q', '--bare', '-b', 'main'])
      git(clone, ['remote', 'add', 'origin', origin])
      git(clone, ['push', '-q', 'origin', 'main'])
    })

    it('--dry-run writes nothing and shows the commands', () => {
      const { status, output } = launch(['--dry-run'])
      expect(output).toContain('+ gh repo edit Koder-SpA/koder --visibility public')
      expect(status).toBe(0)
      expect(writes()).toEqual([])
    })

    it('needs the exact phrase', () => {
      for (const answer of ['', 'yes\n', 'make koder public\n']) expect(launch([], answer).status).toBe(1)
      expect(writes()).toEqual([])
      expect(state().repo.private).toBe(true)
    })

    it('makes the repository public and protects it', () => {
      const { status, output } = launch([], PHRASE)
      expect(output).toContain('is public and protected')
      expect(status).toBe(0)
      expect(writes()[0]).toBe('repo edit Koder-SpA/koder --visibility public --accept-visibility-change-consequences')
      expect(state().repo.has_discussions).toBe(true)
      expect(state().rulesets).toHaveLength(2)
    })

    it('warns when the protection fails, and continues in the next run', () => {
      change((value) => { value.failWrites = ['rulesets'] })
      expect(launch([], PHRASE)).toMatchObject({ status: 1, output: expect.stringContaining('protection is NOT complete') })
      // A local change is a missing requirement, but it must not leave a public repository without rules.
      writeFiles(clone, { note: 'x' })
      change((value) => { value.failWrites = [] })
      expect(launch([]).status).toBe(0)
      expect(state().rulesets).toHaveLength(2)
    })

    it('stops when a requirement is missing', () => {
      writeFiles(clone, { note: 'x' })
      change((value) => { value.checkRuns[0].conclusion = 'failure' })
      const { status, output } = launch([], PHRASE)
      expect(status).toBe(1)
      expect(output).toContain('FAIL  there are local changes')
      expect(output).toContain('FAIL  CI is not green')
      expect(writes()).toEqual([])
    })

    it('stops when a commit of any branch has a personal address, without printing it', () => {
      git(clone, ['checkout', '-qb', 'old'])
      commit(clone, 'first@example.com', 'x')
      git(clone, ['push', '-q', 'origin', 'old'])
      git(clone, ['checkout', '-q', 'main'])
      const { status, output } = launch([], PHRASE)
      expect(status).toBe(1)
      expect(output).toContain('FAIL  1 commits have a personal address')
      expect(output).not.toContain('first@example.com')
      expect(writes()).toEqual([])
    })

    it('finds a credential that was deleted later, in any branch, without printing it', () => {
      const token = `ghp_${'a1B2'.repeat(9)}`
      git(clone, ['checkout', '-qb', 'old'])
      writeFiles(clone, { config: token })
      const leak = commit(clone, OWNER, 'x')
      git(clone, ['rm', '-q', 'config'])
      commit(clone, OWNER, 'y')
      git(clone, ['push', '-q', 'origin', 'old'])
      git(clone, ['checkout', '-q', 'main'])
      const { status, output } = launch([], PHRASE)
      expect(status).toBe(1)
      expect(output).toContain(`possible credentials in these commits: `)
      expect(output).toContain(leak.slice(0, 7))
      expect(output).not.toContain(token)
    })
  })
})
