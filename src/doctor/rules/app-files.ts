import { koderCommand } from '../../lib/package-info.js'
import { findFiles } from '../../lib/project.js'
import { privateFiles, type MobilePlatform } from '../../presets/mobile.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

const DEPTH = 5
const SIGNING = /^(?!debug\.keystore$)(?:.+\.(?:jks|keystore|p8|p12|mobileprovision)|(?:key|keystore)\.properties)$/
const ENV = /^\.env(?!.*\.(?:example|sample|template)$)(?:\..+)?$/
const FIREBASE = /^(?:google-services\.json|GoogleService-Info\.plist)$/
/** Variables with these prefixes end up in the app on purpose. */
const SECRET = /^[ \t]*(?:export[ \t]+)?(?!EXPO_PUBLIC_|VITE_|NG_APP_|PUBLIC_)\w*(?:SECRET|PASSWORD|PRIVATE|TOKEN|API_?KEY|CREDENTIAL)\w*[ \t]*=[ \t]*["']?(?!["'\s#]|$|your|change|example|xxx|<|\$)/im

/** Where a project of each platform keeps its signing files, so that a .gitignore in that folder also counts. */
function samples(platform: MobilePlatform, exists: (path: string) => boolean): string[] {
  const folder = exists(platform) ? `${platform}/` : ''
  return privateFiles([platform])
    .filter((pattern) => !pattern.startsWith('!'))
    .map((pattern) => `${folder}${pattern.replaceAll('*', 'release')}`)
}

/** Files that a mobile app must not share. Only their names appear in the report. */
export function checkAppFiles({ project, preset, isIgnored }: DoctorContext): Finding[] {
  if (!preset.signs) return []
  const findings: Finding[] = []
  const named = (pattern: RegExp): string[] => findFiles(project, pattern, DEPTH).filter((path) => !isIgnored(path))

  for (const path of named(SIGNING)) {
    findings.push(finding('secrets/app-file', path, 'Git does not ignore this file, which can sign or publish the app.', 'Add it to .gitignore and keep it in a secret store. If it was ever committed, replace the key.'))
  }
  for (const path of named(ENV).filter((file) => SECRET.test(project.read(file) ?? ''))) {
    findings.push(finding('secrets/app-file', path, 'Git does not ignore this environment file, and it has what looks like a credential.', 'Add it to .gitignore and revoke the credential if it was ever committed. A mobile app cannot keep a secret, so move it to the backend.'))
  }
  for (const path of named(FIREBASE)) {
    findings.push(finding('gitignore/firebase', path, 'Git does not ignore this file. It has no secrets, but its API key works from anywhere until you restrict it.', 'Restrict the key to your app in Google Cloud. In a public repository, consider ignoring the file.'))
  }

  const exposed = preset.signs.flatMap((platform) => samples(platform, project.exists)).filter((path) => !isIgnored(path))
  if (exposed.length > 0) {
    const lines = privateFiles(preset.signs)
    findings.push(finding('gitignore/app-files', '.gitignore', 'Git does not ignore all the files that sign the app or belong to one computer.', `Run "${koderCommand('add')}", or add these lines to .gitignore: ${lines.join(', ')}.`))
  }
  return findings
}
