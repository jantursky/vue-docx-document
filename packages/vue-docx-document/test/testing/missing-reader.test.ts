import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { Document, Paragraph, Section } from '../../src'
import { renderToParts } from '../../src/testing'

vi.mock('jszip', () => {
  throw new Error("Cannot find package 'jszip'")
})

describe('testing without jszip', () => {
  it('rejects with a message that names the package to install', async () => {
    const Empty = defineComponent({
      setup: () => () => h(Document, null, () => h(Section, null, () => h(Paragraph, null, () => 'x'))),
    })
    await expect(renderToParts(Empty)).rejects.toThrow('npm install -D jszip')
  })
})
