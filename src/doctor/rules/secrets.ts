import { listFiles, AGENT_DIRS, type DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

const TOKENS: [string, RegExp][] = [
  ['a private key', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/g],
  ['an Anthropic key', /\bsk-ant-[\w-]{20,}/g],
  ['an API key', /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{24,}/g],
  ['a GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{40,})/g],
  ['a GitLab token', /\bglpat-[\w-]{20,}/g],
  ['an npm token', /\bnpm_[A-Za-z0-9]{36}\b/g],
  ['an AWS key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ['a Google key', /\bAIza[\w-]{35}/g],
  ['a Slack token', /\bxox[abeoprs]-[\w-]{20,}/g],
  ['a Stripe key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{20,}/g],
  ['a JSON Web Token', /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g],
  ['a password in a URL', /\b[a-z][a-z0-9+]*:\/\/[^\s:/@"'`<>$]+:([^\s:/@"'`<>$]{6,})@(?!localhost|127\.0\.0\.1|db\b|postgres\b)/g],
  ['a bearer token', /\bBearer\s+(?=[\w.~+/-]*\d)[\w.~+/-]{24,}/g],
]
const EXAMPLE = /example|placeholder|your[-_]?|xxxx|0000|1234|changeme|password|\.\.\.|redacted/i

const PERSONAL_PATH = /(?:\/Users\/|\/home\/|\b[A-Za-z]:\\{1,2}Users\\{1,2})([A-Za-z0-9._-]+)/g
const EXAMPLE_USERS = new Set(['me', 'you', 'user', 'username', 'name', 'yourname', 'your-name', 'your-user', 'alice', 'bob', 'foo', 'node', 'runner', 'app', 'shared', 'public', 'linuxbrew', 'ubuntu', 'vscode'])

const lineOf = (text: string, index: number): number => text.slice(0, index).split('\n').length

export function checkSecrets({ project, files, isIgnored }: DoctorContext): Finding[] {
  const findings: Finding[] = []
  // Files that Git ignores stay on this computer, so they cannot leak through the repository.
  for (const { path, text } of files.filter((file) => !isIgnored(file.path))) {
    const seen = new Set<string>()
    for (const [kind, pattern] of TOKENS) {
      for (const match of text.matchAll(pattern)) {
        if (EXAMPLE.test(match[0]) || seen.has(match[0])) continue
        seen.add(match[0])
        // Never print the value: the report may end up in a CI log.
        findings.push(finding('secrets/token', path, `This file contains what looks like ${kind}.`, 'Read it from an environment variable. If this file was ever committed or shared, revoke the credential too, because the Git history keeps it.', lineOf(text, match.index)))
      }
    }
    const personal = [...text.matchAll(PERSONAL_PATH)].find((match) => !EXAMPLE_USERS.has(match[1]!.toLowerCase()))
    if (personal) {
      findings.push(finding('secrets/personal-path', path, 'This file contains a path that exists on one computer only.', 'Use a path relative to the project.', lineOf(text, personal.index)))
    }
  }
  for (const path of AGENT_DIRS.flatMap((dir) => listFiles(project.root, dir))) {
    const name = path.split('/').at(-1)!
    if (/^\.env(\..+)?$/.test(name) && !/\.(example|sample|template)$/.test(name) && !isIgnored(path)) {
      findings.push(finding('secrets/env-file', path, 'There is an environment file inside an agent folder.', 'Delete it, and revoke any credential it contains if it was committed.'))
    }
  }
  return findings
}
