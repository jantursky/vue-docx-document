import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { expect, test } from '@playwright/test'

// Every runtime export of the library must appear in the source the demo shows, so a new export
// fails here until an example uses it. The `src/examples` folder is the one the demo shows.
const examplesDir = join(import.meta.dirname, '..', 'src', 'examples')
const libraryIndex = join(import.meta.dirname, '..', '..', '..', 'packages', 'vue-docx-document', 'src', 'index.ts')

// The names of the runtime exports, read from the entry file: type-only exports are skipped.
const runtimeExports = async (): Promise<string[]> => {
  const source = await readFile(libraryIndex, 'utf8')
  const names: string[] = []
  for (const [, block] of source.matchAll(/export\s*\{([^}]*)\}\s*from/g)) {
    for (const item of block!.split(',').map((part) => part.trim())) {
      if (!item || item.startsWith('type ')) continue
      names.push(
        item
          .split(/\s+as\s+/)
          .at(-1)!
          .trim(),
      )
    }
  }
  for (const [, name] of source.matchAll(/export\s+(?:const|function)\s+(\w+)/g)) names.push(name!)
  return names
}

const sources = async (dir: string): Promise<string> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const parts = await Promise.all(
    entries.map(async (entry): Promise<string> => {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) return sources(path)
      return /\.(vue|ts)$/.test(entry.name) ? readFile(path, 'utf8') : ''
    }),
  )
  return parts.join('\n')
}

test.describe('demo coverage', () => {
  // A single browser is enough: this test reads files and never opens a page.
  test.skip(({ browserName }) => browserName !== 'chromium', 'reads files only')

  test('every export of the library appears in a shown example', async () => {
    const shown = await sources(examplesDir)
    const missing = (await runtimeExports()).filter((name) => !new RegExp(`\\b${name}\\b`).test(shown))
    expect(missing).toEqual([])
  })
})
