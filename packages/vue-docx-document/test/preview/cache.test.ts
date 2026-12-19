import { describe, expect, it } from 'vitest'

import type { DocxModel } from '../../src/core/model'
import { buildFlow } from '../../src/preview/flow'
import { columnWidth, mergeMeasurements, signature, signaturesOf, type Measurements } from '../../src/preview/layout'

const paragraph = (text: string) => ({
  kind: 'paragraph' as const,
  children: [{ kind: 'text' as const, text, style: {} }],
  style: {},
})

const modelOf = (blocks: unknown[], extra: Partial<DocxModel> = {}): DocxModel =>
  ({
    defaults: { font: 'Arial', size: 11 },
    sections: [
      {
        page: { width: 612, height: 792, orientation: 'portrait' },
        margin: { top: 72, right: 72, bottom: 72, left: 72, header: 36, footer: 36, gutter: 0 },
        type: 'nextPage',
        titlePage: false,
        headers: {},
        footers: {},
        children: blocks,
      },
    ],
    footnotes: [],
    lists: [],
    ...extra,
  }) as unknown as DocxModel

describe('signatures', () => {
  it('is the same for the same content at the same width, and different when either changes', () => {
    const a = modelOf([paragraph('Hello')])
    const b = modelOf([paragraph('Hello')])
    const sa = signaturesOf(buildFlow(a), a, true)
    const sb = signaturesOf(buildFlow(b), b, true)
    const [keyA] = [...sa.items.keys()]
    const [keyB] = [...sb.items.keys()]
    expect(sa.items.get(keyA!)).toBe(sb.items.get(keyB!))

    const c = modelOf([paragraph('Hello again')])
    const sc = signaturesOf(buildFlow(c), c, true)
    expect(sc.items.get([...sc.items.keys()][0]!)).not.toBe(sa.items.get(keyA!))
  })

  it('changes with the column width', () => {
    const narrow = modelOf([paragraph('Hi')], {})
    const wide = modelOf([paragraph('Hi')], {})
    wide.sections[0]!.margin.left = 10
    const flowA = buildFlow(narrow)
    const flowB = buildFlow(wide)
    expect(columnWidth(narrow.sections[0]!)).not.toBe(columnWidth(wide.sections[0]!))
    const a = signaturesOf(flowA, narrow, true).items.get(flowA.sections[0]!.items[0]!.key)
    const b = signaturesOf(flowB, wide, true).items.get(flowB.sections[0]!.items[0]!.key)
    expect(a).not.toBe(b)
  })

  it('is not cached while fonts still load, or for blocks that hold bytes', () => {
    const model = modelOf([paragraph('Text')])
    const flow = buildFlow(model)
    const loading = signaturesOf(flow, model, false)
    expect([...loading.items.values()].every((sig) => sig === undefined)).toBe(true)
    expect(signature(flow, { data: new Uint8Array([1, 2]) }, {})).toBeUndefined()
  })
})

describe('mergeMeasurements', () => {
  const sized = (key: string, height: number): Measurements => ({
    items: new Map([[key, { height }]]),
    notes: new Map(),
  })

  it('takes a fresh measurement when there is one, and a cached one when there is not (hit)', () => {
    const model = modelOf([paragraph('Cached')])
    const flow = buildFlow(model)
    const signatures = signaturesOf(flow, model, true)
    const key = flow.sections[0]!.items[0]!.key
    const sig = signatures.items.get(key)!
    const cache = { items: new Map([[sig, { height: 14 }]]), notes: new Map<string, number>() }

    const hit = mergeMeasurements(signatures, cache, { items: new Map(), notes: new Map() })
    expect(hit.measured.items.get(key)).toEqual({ height: 14 })
    expect(hit.cache.items.get(sig)).toEqual({ height: 14 })

    const fresh = mergeMeasurements(signatures, cache, sized(key, 20))
    expect(fresh.measured.items.get(key)).toEqual({ height: 20 })
  })

  it('misses when nothing is cached, and drops entries the document no longer uses', () => {
    const model = modelOf([paragraph('New')])
    const flow = buildFlow(model)
    const signatures = signaturesOf(flow, model, true)
    const key = flow.sections[0]!.items[0]!.key
    const stale = { items: new Map([['old signature', { height: 99 }]]), notes: new Map<string, number>() }

    const miss = mergeMeasurements(signatures, stale, { items: new Map(), notes: new Map() })
    expect(miss.measured.items.has(key)).toBe(false)
    expect(miss.cache.items.has('old signature')).toBe(false)
  })
})
