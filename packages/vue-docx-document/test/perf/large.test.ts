import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { Document, Paragraph, renderToModel, Section, writeModel } from '../../src'
import { paginate } from '../../src/preview/paginate'
import { largeDocument, largeTable, tableRows, tableSection } from '../bench/fixtures'

// Loose bounds, about 5 times the vitest (happy-dom) baseline of the case: resolve 5,000 paragraphs ~350 ms,
// write ~420 ms, a 5,000-row table ~750 ms, paginate ~0.4 ms. CI noise does not fail them, but a stage that
// turns quadratic does. Times are in milliseconds.
const BOUND = {
  resolve5kParagraphs: 2000,
  write5kParagraphs: 2500,
  resolve5kRowTable: 5000,
  paginate5kRows: 250,
}

/** Runs `fn` and returns its time in ms, after one warm-up call. */
const timed = async (fn: () => unknown): Promise<number> => {
  await fn()
  const start = performance.now()
  await fn()
  return performance.now() - start
}

const paragraphs = (count: number) =>
  defineComponent(
    () => () =>
      h(Document, null, () =>
        h(Section, null, () =>
          Array.from({ length: count }, (_, i) => h(Paragraph, null, () => `Paragraph ${i} text`)),
        ),
      ),
  )

describe('large documents: time bounds', () => {
  it('resolves 5,000 paragraphs within its bound', async () => {
    const Doc = paragraphs(5000)
    expect(await timed(() => renderToModel(Doc))).toBeLessThan(BOUND.resolve5kParagraphs)
  })

  it('writes 5,000 paragraphs within its bound', async () => {
    const Doc = paragraphs(5000)
    const time = await timed(async () => writeModel(await renderToModel(Doc), 'uint8array'))
    expect(time).toBeLessThan(BOUND.write5kParagraphs)
  })

  it('resolves a 5,000-row table within its bound', async () => {
    const Table = largeTable(5000)
    expect(await timed(() => renderToModel(Table))).toBeLessThan(BOUND.resolve5kRowTable)
  })

  it('paginates a 5,000-row table within its bound', async () => {
    const sections = tableSection(5000)
    expect(await timed(() => paginate(sections))).toBeLessThan(BOUND.paginate5kRows)
  })
})

describe('large table pagination', () => {
  it('paginates 5,000 unbreakable rows within the bound', async () => {
    const sections = tableSection(5000, true)
    expect(await timed(() => paginate(sections))).toBeLessThan(BOUND.paginate5kRows)
  })

  it('grows linearly: 8 times the rows costs under 20 times the time', async () => {
    // Quadratic pagination would cost 64 times more; the bound leaves room for timer noise.
    const small = tableSection(5000, true)
    const large = tableSection(40000, true)
    const smallTime = await timed(() => paginate(small))
    const largeTime = await timed(() => paginate(large))
    expect(largeTime).toBeLessThan(Math.max(smallTime, 1) * 20)
  })

  it('keeps every row of a long table on the pages, in order', () => {
    const rows = tableRows(3000)
    const sections = [
      {
        type: 'nextPage' as const,
        height: 700,
        columns: 1,
        sameGeometry: true,
        items: [{ height: 0, breakBefore: false, keepNext: false, footnoteHeight: 0, rows }],
      },
    ]
    const covered = paginate(sections).flatMap((page) =>
      page.parts.map((part) => part.rows!).map(([start, end]) => [start, end]),
    )
    expect(covered[0]![0]).toBe(0)
    for (let index = 1; index < covered.length; index++) {
      expect(covered[index]![0]).toBe(covered[index - 1]![1])
    }
    expect(covered.at(-1)![1]).toBe(3000)
  })
})

describe('large documents: output', () => {
  it('keeps the same model for a small document', async () => {
    const model = await renderToModel(paragraphs(3))
    expect(model.sections).toHaveLength(1)
    const texts = model.sections[0]!.children.map((block) => JSON.stringify(block)).join('\n')
    expect(texts).toContain('Paragraph 0 text')
    expect(texts).toContain('Paragraph 2 text')
    expect(model.sections[0]!.children).toHaveLength(3)
  })

  it('paginates a long document into the same number of pages as a known layout', () => {
    // 5,000 seeded items of 12 to 18 points on a 700 point body. The count is pinned: any change to
    // how pages fill shows up here, and the bench output is compared against it.
    const pages = paginate(largeDocument(5000))
    expect(pages).toHaveLength(109)
    expect(pages[0]!.parts[0]).toEqual({ section: 0, item: 0 })
    expect(pages.at(-1)!.parts.at(-1)!.item).toBe(4999)
  })
})
