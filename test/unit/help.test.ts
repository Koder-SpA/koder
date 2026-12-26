import { expect, it } from 'vitest'
import { koder } from '../../scripts/generated.js'
import { packageRoot } from '../../src/lib/package-info.js'

it('prints each section of the help once', () => {
  // A section title is a line without indentation, after an empty line.
  const titles = [...koder(['--help'], packageRoot()).matchAll(/\n\n(\S.*)/g)].map((match) => match[1]!)
  expect(titles).toEqual(expect.arrayContaining(['Usage', 'Frameworks', 'General']))
  expect(titles.filter((title, index) => titles.indexOf(title) !== index)).toEqual([])
})
