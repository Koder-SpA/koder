import { KoderError } from './lib/errors.js'
import { koderVersion } from './lib/package-info.js'
import { print } from './lib/ui.js'

const HELP = `koder: create, equip and audit projects so coding agents can work in them.

Usage
  koder <command> [options]

Options
  -h, --help       Show help
  -v, --version    Show the version
`

async function main(argv: string[]): Promise<void> {
  const [command] = argv
  if (command === '-v' || command === '--version') return print(koderVersion())
  if (!command || command === '-h' || command === '--help') return print(HELP)
  throw new KoderError(`Unknown command "${command}". Run "koder --help".`, 2)
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const expected = error instanceof KoderError
  process.stderr.write(`${expected ? `koder: ${error.message}` : error instanceof Error ? error.stack : String(error)}\n`)
  process.exitCode = expected ? error.exitCode : 1
})
