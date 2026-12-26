import { badgeSvg } from '../src/doctor/badge.js'
import { diagnose } from '../src/doctor/index.js'
import { packageRoot } from '../src/lib/package-info.js'
import { runScript, type Generated } from './generated.js'

/** The score of this repository, for its README. */
export const badge = (): Generated => ({
  command: 'badge',
  files: { 'assets/badges/doctor.svg': badgeSvg(diagnose(packageRoot()).score) },
})

runScript(import.meta.url, badge)
