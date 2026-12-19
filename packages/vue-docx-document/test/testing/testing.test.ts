import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { Document, Paragraph, Section } from '../../src'
import { renderToParts, renderToText } from '../../src/testing'

const TwoParagraphs = defineComponent({
  setup: () => () =>
    h(Document, null, () =>
      h(Section, null, () => [h(Paragraph, null, () => 'Hello'), h(Paragraph, null, () => 'World')]),
    ),
})

describe('renderToText', () => {
  it('returns one line per paragraph, in order', async () => {
    expect(await renderToText(TwoParagraphs)).toBe('Hello\nWorld')
  })

  it('decodes XML entities in the text', async () => {
    const Ampersand = defineComponent({
      setup: () => () => h(Document, null, () => h(Section, null, () => h(Paragraph, null, () => 'Tom & <Jerry>'))),
    })
    expect(await renderToText(Ampersand)).toBe('Tom & <Jerry>')
  })
})

describe('renderToParts', () => {
  it('returns the XML parts of the file by path', async () => {
    const parts = await renderToParts(TwoParagraphs)
    expect(parts['word/document.xml']).toContain('Hello')
    expect(parts['[Content_Types].xml']).toBeDefined()
    expect(Object.keys(parts).every((name) => /\.(xml|rels)$/.test(name))).toBe(true)
  })
})
