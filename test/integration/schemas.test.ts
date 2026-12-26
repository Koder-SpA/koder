import { Ajv2020 } from 'ajv/dist/2020.js'
import { describe, expect, it } from 'vitest'
import { adapters } from '../../src/agents/index.js'
import { formatManifest, type Manifest } from '../../src/harness/manifest.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { koder } from '../../scripts/generated.js'
import { read, tempProject } from '../helpers.js'

const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: false })
const validator = (name: string) => ajv.compile(JSON.parse(read(packageRoot(), `schemas/${name}.schema.json`)))
const isManifest = validator('harness')
const isReport = validator('doctor-report')

/** Errors of the schema for a JSON text, so that a failure says what is wrong. */
function errors(validate: typeof isManifest, text: string): unknown[] {
  validate(JSON.parse(text))
  return validate.errors ?? []
}

const NEXT = { 'package.json': '{"name":"shop","scripts":{"test":"vitest run"},"dependencies":{"next":"16.0.0"}}' }

describe('schemas follow the real output of the CLI', () => {
  it('accepts this repository', () => {
    expect(errors(isManifest, read(packageRoot(), '.koder/harness.json'))).toEqual([])
    expect(errors(isReport, koder(['doctor', '--json'], packageRoot()))).toEqual([])
  })

  it('accepts a project before and after koder add, with every agent', () => {
    const root = tempProject(NEXT)
    const before = koder(['doctor', '--json'], root)
    expect(errors(isReport, before)).toEqual([])
    expect(JSON.parse(before).diagnostics.length).toBeGreaterThan(3)

    koder(['add', '--yes', '--no-skills', '--agent', [...adapters.map(({ id }) => id), 'windsurf'].join(',')], root)
    expect(errors(isManifest, read(root, '.koder/harness.json'))).toEqual([])
    expect(errors(isReport, koder(['doctor', '--json'], root))).toEqual([])
  })

  it('accepts findings with a line and without a file', () => {
    const report = koder(['doctor', '--json'], tempProject({ 'AGENTS.md': '# Rules\n\n@docs/missing.md\n', 'CLAUDE.md': '@AGENTS.md\n@nope.md\n' }))
    const findings = JSON.parse(report).diagnostics as { file: string | null; line: number | null }[]
    expect(findings.some(({ line }) => line !== null)).toBe(true)
    expect(findings.some(({ file }) => file === null)).toBe(true)
    expect(errors(isReport, report)).toEqual([])
  })

  it('accepts what a team chooses in koder new and koder skills', () => {
    const manifest: Manifest = { koder: '0.1.0', preset: 'nextjs', agents: ['codex'], packageManager: 'pnpm', skills: { names: [], agents: [], chosen: [] }, mcp: ['supabase'], files: {} }
    expect(errors(isManifest, formatManifest(manifest))).toEqual([])
  })

  it('rejects other content', () => {
    const manifest = JSON.parse(read(packageRoot(), '.koder/harness.json'))
    expect(isManifest({ ...manifest, schema: 2 })).toBe(false)
    expect(isManifest({ ...manifest, files: { 'AGENTS.md': 'not a hash' } })).toBe(false)
    expect(isManifest({ ...manifest, extra: true })).toBe(false)
    expect(isReport({ score: 100 })).toBe(false)
  })
})
