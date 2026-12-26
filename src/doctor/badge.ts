import { label } from './score.js'

const COLORS = { Ready: '4c1', Good: '97ca00', 'Needs work': 'dfb317', 'Not ready': 'e05d44' }

export function shieldsUrl(score: number): string {
  return `https://img.shields.io/badge/agent%20ready-${score}%2F100-${COLORS[label(score)]}`
}

/** A static badge with no external requests, so it can be committed. */
export function badgeSvg(score: number): string {
  const value = `${score}/100`
  const left = 84
  const right = value.length * 7 + 12
  const width = left + right
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="agent ready: ${value}">
  <title>agent ready: ${value}</title>
  <clipPath id="r"><rect width="${width}" height="20" rx="3"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${left}" height="20" fill="#444"/>
    <rect x="${left}" width="${right}" height="20" fill="#${COLORS[label(score)]}"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${left / 2}" y="14">agent ready</text>
    <text x="${left + right / 2}" y="14">${value}</text>
  </g>
</svg>
`
}
