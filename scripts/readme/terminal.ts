/** A small terminal that turns the output of the CLI into the screens a person sees. */

/** The size of the terminal of the banner. koder adapts its lists to it. */
export const COLUMNS = 100
export const ROWS = 21

export type Color = 'text' | 'dim' | 'red' | 'yellow' | 'green' | 'blue' | 'cyan'
export type Cell = { char: string; color: Color; bold: boolean; inverse: boolean }
export type Line = (Cell | undefined)[]

const COLORS: Record<number, Color> = { 31: 'red', 32: 'green', 33: 'yellow', 34: 'blue', 36: 'cyan', 39: 'text', 90: 'dim' }
const ESCAPE = '\u001b'
const TOKENS = new RegExp(`${ESCAPE}\\[(\\??[\\d;]*)([A-Za-z])|\\n|[^\\n${ESCAPE}]`, 'gu')

export class Terminal {
  /** Everything printed, also what already scrolled away. */
  lines: Line[]
  /** How many lines scrolled away. A terminal never scrolls back. */
  scroll = 0
  private row: number
  private column = 0
  private color: Color = 'text'
  private bold = false
  private dim = false
  private inverse = false

  /** `used` lines are taken by the command that the person typed. */
  constructor(used: number) {
    this.lines = Array.from({ length: used }, () => [])
    this.row = used
  }

  write(output: string): void {
    for (const [token, parameters = '', action] of output.matchAll(TOKENS)) {
      if (action) this.control(action, parameters)
      else if (token === '\n') this.newLine()
      else {
        if (this.column === COLUMNS) this.newLine()
        this.line()[this.column] = { char: token, color: this.dim ? 'dim' : this.color, bold: this.bold, inverse: this.inverse }
        this.column += 1
      }
    }
  }

  private line(): Line {
    while (this.lines.length <= this.row) this.lines.push([])
    return this.lines[this.row]!
  }

  private newLine(): void {
    this.row += 1
    this.column = 0
    this.line()
    this.scroll = Math.max(this.scroll, this.row + 1 - ROWS)
  }

  private control(action: string, parameters: string): void {
    const count = Number.parseInt(parameters) || 1
    if (action === 'm') for (const code of parameters.split(';')) this.style(Number(code))
    else if (action === 'A') this.row = Math.max(this.scroll, this.row - count)
    else if (action === 'B') this.row = Math.min(this.scroll + ROWS - 1, this.row + count)
    else if (action === 'D') this.column = Math.max(0, this.column - count)
    else if (action === 'G') this.column = count - 1
    else if (action === 'K' && parameters === '2') this.lines[this.row] = []
    else if (action === 'J' && parameters === '') {
      this.line().length = Math.min(this.line().length, this.column)
      this.lines.length = this.row + 1
    } else if (!parameters.startsWith('?')) throw new Error(`The terminal of the banner does not know the sequence "${parameters}${action}"`)
  }

  private style(code: number): void {
    if (code === 0) [this.color, this.bold, this.dim, this.inverse] = ['text', false, false, false]
    else if (code === 1) this.bold = true
    else if (code === 2) this.dim = true
    else if (code === 22) this.bold = this.dim = false
    else if (code === 7 || code === 27) this.inverse = code === 7
    else if (COLORS[code]) this.color = COLORS[code]
    else throw new Error(`The terminal of the banner does not know the style ${code}`)
  }
}
