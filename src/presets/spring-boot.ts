import { buildCommand, readBuild } from '../ecosystems/java.js'
import type { Preset } from './types.js'

export const springBoot: Preset = {
  id: 'spring-boot',
  name: 'Spring Boot',
  detect: (project) => readBuild(project).text.includes('org.springframework.boot'),
  ecosystem: 'java',
  tasks: (project) => ({ dev: [buildCommand(project), readBuild(project).tool === 'maven' ? 'spring-boot:run' : 'bootRun'] }),
  frontend: false,
  rules: ['testing', 'spring-boot'],
  mcp: [],
  // The Spring team publishes no skills. This one is in the community collection that GitHub maintains.
  skills: { source: 'github/awesome-copilot', names: ['java-springboot'], pattern: /^(java|spring)(-|$)/, community: true },
  requires: [
    { name: 'curl', version: ['curl', '--version'], matches: /^curl \d/, install: 'https://curl.se/download.html' },
    { name: 'tar', version: ['tar', '--version'], matches: /tar/, install: 'the package manager of your system' },
  ],
  // The command that Spring Initializr documents. The service also has a CLI, but it needs its own installation.
  generator: ({ name, cwd }) => ({
    command: 'curl',
    args: [
      '-fsS',
      'https://start.spring.io/starter.tgz',
      ...[`type=gradle-project`, 'language=java', 'dependencies=web', `baseDir=${name}`, `artifactId=${name}`, `name=${name}`, `packageName=com.example.${name}`].flatMap((value) => ['-d', value]),
    ],
    pipeTo: ['tar', '-xzf', '-'],
    cwd,
  }),
}
