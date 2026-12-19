import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, reactive } from 'vue'

import { Document, DocxPreview, PageBreak, Paragraph, Section } from '../../src'

// 200 pages: one paragraph per page, separated by page breaks.
const PAGES = 200

const Book = defineComponent({
  props: { edited: { type: Number, default: -1 } },
  setup: (props) => () =>
    h(Document, null, () =>
      h(Section, null, () =>
        Array.from({ length: PAGES }).flatMap((_, index) => {
          const text = index === props.edited ? `Page ${index} edited` : `Page ${index} text`
          const paragraph = h(Paragraph, null, () => text)
          return index < PAGES - 1 ? [paragraph, h(PageBreak)] : [paragraph]
        }),
      ),
    ),
})

const hosts: HTMLElement[] = []
const apps: { unmount(): void }[] = []

const waitFor = async <T>(read: () => T | null | undefined | false): Promise<T> => {
  for (let attempt = 0; attempt < 400; attempt++) {
    const value = read()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  throw new Error('condition not met')
}

const mount = (state: { edited: number }) => {
  const host = document.createElement('div')
  host.style.width = '900px'
  document.body.append(host)
  hosts.push(host)
  const app = createApp({
    render: () =>
      h(DocxPreview, { document: Book, documentProps: { edited: state.edited }, debounce: 0, label: 'Book' }),
  })
  app.mount(host)
  apps.push(app)
  return host
}

/** The text of every page, in order: what a reader sees, independent of how it was laid out. */
const pageTexts = (host: HTMLElement) =>
  Array.from(host.querySelectorAll('[data-docx-page]')).map((page) => page.textContent)

afterEach(() => {
  vi.restoreAllMocks()
  apps.splice(0).forEach((app) => app.unmount())
  hosts.splice(0).forEach((host) => host.remove())
})

describe('preview of a 200-page document', () => {
  it('measures far fewer boxes after one paragraph changes, and lays out the same pages as a full layout', async () => {
    const state = reactive({ edited: -1 })
    const host = mount(state)
    await waitFor(
      () => host.querySelectorAll('[data-docx-page]').length === PAGES && host.querySelector('[data-docx-page]'),
    )

    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect')
    state.edited = 100
    await waitFor(() => host.textContent.includes('Page 100 edited'))
    const incremental = spy.mock.calls.length
    spy.mockRestore()

    // A full layout of the same document, mounted fresh, with nothing cached.
    const fresh = mount({ edited: 100 })
    await waitFor(
      () => fresh.querySelectorAll('[data-docx-page]').length === PAGES && fresh.querySelector('[data-docx-page]'),
    )
    const full = fresh.querySelectorAll('[data-docx-page]').length
    expect(full).toBe(PAGES)

    const spyFull = vi.spyOn(Element.prototype, 'getBoundingClientRect')
    const counted = mount({ edited: 101 })
    await waitFor(() => counted.textContent.includes('Page 101 edited'))
    const fullCalls = spyFull.mock.calls.length
    spyFull.mockRestore()

    // One changed paragraph measures about one block; a full pass measures every block.
    expect(incremental).toBeLessThan(fullCalls / 10)
    expect(pageTexts(host)).toEqual(pageTexts(fresh))
  })
})
