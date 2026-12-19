// Large-document timings. Run with `bun run bench`; the script prints the median of each case.
//
// Baseline, before the 1.2.0 changes (Bun, this machine, median of 5 runs):
//   resolve 1,000 paragraphs   15.8 ms    write 1,000 paragraphs   26.4 ms
//   resolve 5,000 paragraphs   64.5 ms    write 5,000 paragraphs   88.0 ms
//   resolve a 5k-row table    296.1 ms
//   paginate 5k paragraphs      0.3 ms    paginate a 5k-row table   0.4 ms
// Repeated runs on one machine vary by about 40 percent; compare medians of several runs, not single ones.
// Resolve and write did not change in 1.2.0 (no gain in this bench), so their numbers only show the noise.
// Pagination is linear already: 40,000 unbreakable rows take about 0.5 ms (see test/perf).
// Vitest 5 has no bench API, so this is a plain Bun script that shares the fixtures with the perf test.
import { defineComponent, h } from 'vue'

import { Document, Paragraph, renderToModel, Section, writeModel } from '../../src'
import { paginate } from '../../src/preview/paginate'
import { largeDocument, largeTable, tableSection } from './fixtures'

const median = async (runs: number, fn: () => unknown): Promise<number> => {
  const times: number[] = []
  for (let i = 0; i < runs; i++) {
    const start = performance.now()
    await fn()
    times.push(performance.now() - start)
  }
  times.sort((a, b) => a - b)
  return times[Math.floor(times.length / 2)]!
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

const cases: [string, () => unknown][] = []
for (const count of [1000, 5000]) {
  const Doc = paragraphs(count)
  cases.push([`resolve ${count} paragraphs`, () => renderToModel(Doc)])
  cases.push([`write ${count} paragraphs`, async () => writeModel(await renderToModel(Doc), 'uint8array')])
}
const Table = largeTable(5000)
cases.push(['resolve a 5k-row table', () => renderToModel(Table)])
const flow = largeDocument(5000)
cases.push(['paginate 5k paragraphs', () => paginate(flow)])
const rows = tableSection(5000)
cases.push(['paginate a 5k-row table', () => paginate(rows)])
const joined = tableSection(5000, true)
cases.push(['paginate 5k unbreakable rows', () => paginate(joined)])

for (const [name, fn] of cases) {
  console.log(`${name.padEnd(30)} ${(await median(5, fn)).toFixed(1)} ms`)
}
