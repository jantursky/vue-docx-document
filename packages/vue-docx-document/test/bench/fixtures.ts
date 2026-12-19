import { defineComponent, h } from 'vue'

import { Document, Paragraph, Section, Table, TableCell, TableRow } from '../../src'
import type { PaginateSection } from '../../src/preview/paginate'

/** A tiny deterministic generator, so every run measures the same document. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 2 ** 32
}

/** One section of `count` paragraphs. */
export const largeDocument = (count: number): PaginateSection[] => {
  const random = seeded(7)
  return [
    {
      type: 'nextPage',
      height: 700,
      columns: 1,
      sameGeometry: true,
      items: Array.from({ length: count }, () => ({
        height: 12 + random() * 6,
        breakBefore: false,
        keepNext: false,
        footnoteHeight: 0,
      })),
    },
  ]
}

/** One section with a single table of `count` rows; some rows are joined by row spans. */
export const paginateInput = largeDocument

export const largeTable = (count: number) => {
  const Table5k = defineComponent(
    () => () =>
      h(Document, null, () =>
        h(Section, null, () =>
          h(Table, null, () =>
            Array.from({ length: count }, (_, i) =>
              h(TableRow, null, () => [
                h(TableCell, null, () => h(Paragraph, null, () => `Row ${i}`)),
                h(TableCell, null, () => h(Paragraph, null, () => `Value ${i * 3}`)),
              ]),
            ),
          ),
        ),
      ),
  )
  return Table5k
}

/**
 * Rows of one table for pagination: heights vary. By default every 50th row is joined to the next by a span;
 * `unbreakable` joins all of them, which makes one long group that must be measured as a whole.
 */
export const tableRows = (count: number, unbreakable = false) => {
  const random = seeded(11)
  return Array.from({ length: count }, (_, index) => ({
    height: 14 + random() * 8,
    header: index === 0,
    splitBefore: unbreakable ? index === 0 : index % 50 !== 49,
  }))
}

/** A section holding one table of `count` rows. */
export const tableSection = (count: number, unbreakable = false): PaginateSection[] => [
  {
    type: 'nextPage',
    height: 700,
    columns: 1,
    sameGeometry: true,
    items: [{ height: 0, breakBefore: false, keepNext: false, footnoteHeight: 0, rows: tableRows(count, unbreakable) }],
  },
]
