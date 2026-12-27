import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs'
import { basename, join } from 'node:path'
import { activeSources, frameworkSource, kindOf } from '../../harness/skills.js'
import { parseFrontmatter } from '../../lib/frontmatter.js'
import { koderCommand } from '../../lib/package-info.js'
import { isInside } from '../../lib/paths.js'
import { presets } from '../../presets/index.js'
import { AGENT_DIRS, type DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

/** Workflows that koder writes as skills. They are not knowledge about the project. */
export const WORKFLOW_SKILLS = ['feature', 'hotfix']

export const QUOTE_FIX = 'Quote values that contain ": ", for example description: "Use first: then stop".'

type Skill = { name: string; path: string }

function listSkills(root: string): { skills: Skill[]; broken: string[] } {
  const skills = new Map<string, Skill>()
  const broken: string[] = []
  for (const dir of AGENT_DIRS.map((agentDir) => `${agentDir}/skills`)) {
    if (!existsSync(join(root, dir)) || !lstatSync(join(root, dir)).isDirectory()) continue
    for (const name of readdirSync(join(root, dir)).sort()) {
      const path = `${dir}/${name}`
      const target = join(root, path)
      const isLink = lstatSync(target).isSymbolicLink()
      if (!existsSync(target)) {
        broken.push(path)
        continue
      }
      const real = realpathSync(target)
      // A skill outside the project is not part of it, and it may be private.
      if (isLink && !isInside(realpathSync(root), real)) continue
      if (!lstatSync(real).isDirectory()) continue
      if (!skills.has(real)) skills.set(real, { name, path })
    }
  }
  return { skills: [...skills.values()], broken }
}

export function checkSkills({ project, preset, chosenSkills }: DoctorContext): Finding[] {
  const { skills, broken } = listSkills(project.root)
  const findings = broken.map((path) =>
    finding('skills/invalid', path, 'This skill is a link to a folder that does not exist.', 'Install the skill again with "npx skills add", or remove the link.'),
  )

  for (const skill of skills) {
    const file = `${skill.path}/SKILL.md`
    const report = (message: string, fix: string): void => void findings.push(finding('skills/invalid', file, message, fix))
    const text = project.read(file)
    if (text === null) {
      report('The skill has no SKILL.md.', 'Add a SKILL.md with "name" and "description", or remove the folder.')
      continue
    }
    const { data, error, loose } = parseFrontmatter(text)
    if (loose) {
      findings.push(finding('skills/loose-yaml', file, `The frontmatter is not valid YAML (${loose}). Pi and "npx skills" skip this skill, although other agents repair it.`, QUOTE_FIX))
    }
    if (error) report(`The frontmatter is not valid YAML: ${error}.`, QUOTE_FIX)
    else if (!data) report('The skill has no frontmatter, so agents cannot tell when to use it.', 'Add "name" and "description" between "---" lines at the top.')
    else if (typeof data.description !== 'string' || !data.description.trim()) report('The skill has no description, so agents cannot tell when to use it.', 'Add a "description" that says what it does and when to use it.')
    else if (data.description.length > 1024) report('The description is over 1024 characters.', 'Shorten the description and move details to the body.')
    else if (data.name !== undefined && data.name !== basename(skill.path)) report(`The name "${String(data.name)}" does not match the folder.`, `Use "${basename(skill.path)}" in both.`)
    else if (typeof data.name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name)) report('The skill has no valid name.', 'Use lowercase letters, numbers and single dashes, equal to the folder name.')
  }

  const knowledge = skills.filter((skill) => !WORKFLOW_SKILLS.includes(skill.name))
  const isChosen = ({ name }: Skill): boolean => chosenSkills?.includes(name) ?? false
  const framework = frameworkSource(preset)
  // A missing skill is a problem only when the framework has official ones and the team did not choose none.
  if (framework && chosenSkills?.length !== 0) {
    const { source, pattern } = framework
    const active = activeSources(project, preset)
    const others = active.filter((item) => kindOf(item) === 'dependency').map((item) => item.source)
    const optional = active.flatMap(({ source: other, company }) => (company ? ` ${company.name} has more in ${other}, only if you choose them with "${koderCommand('skills')}".` : '')).join('')
    const more = others.length > 0 ? ` This project can also use the ones of ${others.join(' and ')}. "${koderCommand('add')}" installs what koder recommends from all of them.` : ''
    const install = `Run "npx skills add ${source}", the official skills of ${preset.name}.${more}${optional}`
    if (knowledge.length === 0) {
      findings.push(finding('skills/none', null, 'No skills are installed.', install))
    } else if (!knowledge.some((skill) => pattern.test(skill.name) || isChosen(skill))) {
      findings.push(finding('skills/no-framework', null, `None of the ${knowledge.length} installed skills covers ${preset.name}.`, install))
    }
  }

  const others = presets.filter((other) => other.id !== preset.id && !other.detect(project))
  const isKnown = ({ name }: Skill): boolean => (chosenSkills?.includes(name) ?? false) || preset.skills.some(({ pattern }) => pattern.test(name))
  for (const skill of framework ? knowledge.filter((item) => !isKnown(item)) : []) {
    const owner = others.find((other) => frameworkSource(other)?.pattern.test(skill.name))
    if (owner) {
      findings.push(finding('skills/unrelated', skill.path, `This skill is for ${owner.name}, but the project uses ${preset.name}.`, `Remove it with "npx skills remove ${skill.name}".`))
    }
  }
  return findings
}
