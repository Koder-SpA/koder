import { styleText } from 'node:util'

type Style = Parameters<typeof styleText>[0]

function colorEnabled(): boolean {
  if (process.env.NO_COLOR) return false
  if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') return true
  return process.stdout.isTTY === true
}

export function paint(style: Style, text: string): string {
  return colorEnabled() ? styleText(style, text, { validateStream: false }) : text
}

export type Print = (line?: string) => void
export const print: Print = (line = '') => void process.stdout.write(`${line}\n`)
