import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h } from 'vue'

import { Document, DocxPreview, Paragraph, Section } from '../../src'

const Simple = defineComponent(
  () => () => h(Document, null, () => h(Section, null, () => h(Paragraph, null, () => 'Scrollable text'))),
)

const hosts: HTMLElement[] = []
const mountPreview = (width: string, scale: number) => {
  const host = document.createElement('div')
  host.style.width = width
  document.body.append(host)
  hosts.push(host)
  const app = createApp({ render: () => h(DocxPreview, { document: Simple, debounce: 0, scale, label: 'Demo' }) })
  app.mount(host)
  return host
}

const waitFor = async <T>(read: () => T | null | undefined | false): Promise<T> => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const value = read()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error('condition not met')
}

afterEach(() => {
  hosts.splice(0).forEach((host) => host.remove())
})

describe('preview scroll region in a browser', () => {
  it('is focusable and holds the overflow when scaled pages are wider than the root', async () => {
    const host = mountPreview('300px', 1.5)
    const region = await waitFor(() => host.querySelector<HTMLElement>('[data-docx-preview-scroll]'))
    expect(region.getAttribute('tabindex')).toBe('0')
    expect(region.getAttribute('role')).toBe('region')
    region.focus()
    expect(document.activeElement).toBe(region)
    expect(region.scrollWidth).toBeGreaterThan(region.clientWidth)
  })

  it('adds no scroll region and no tab stop when the pages fit', async () => {
    const host = mountPreview('1200px', 1)
    await waitFor(() => host.querySelector('[data-docx-page]'))
    expect(host.querySelector('[data-docx-preview-scroll]')).toBeNull()
    expect(host.querySelector('[tabindex]')).toBeNull()
  })
})
