import { Document as DocxDocument, Paragraph as DocxParagraph } from 'docx'
import { describe, expect, it } from 'vitest'

import { DocxError, renderToBuffer } from '../../src'
import { Names, unzip } from '../fixtures'

describe('transform', () => {
  it('packs the document the transform returns', async () => {
    const bytes = await renderToBuffer(
      Names,
      { names: ['a'] },
      {
        transform: () =>
          new DocxDocument({
            creator: 'Tester',
            title: 'Replaced',
            sections: [{ children: [new DocxParagraph('Changed')] }],
          }),
      },
    )
    const files = await unzip(bytes)
    expect(files['docProps/core.xml']).toContain('<dc:title>Replaced</dc:title>')
    expect(files['word/document.xml']).toContain('Changed')
  })

  it('packs the document as built when the transform returns nothing', async () => {
    const bytes = await renderToBuffer(Names, { names: ['a'] }, { transform: () => undefined })
    expect((await unzip(bytes))['word/document.xml']).toContain('a')
  })

  it('rejects with a render-failed DocxError when the transform throws', async () => {
    const error = await renderToBuffer(
      Names,
      { names: ['a'] },
      {
        transform: () => {
          throw new Error('no')
        },
      },
    ).then(
      () => {
        throw new Error('expected a rejection')
      },
      (reason: unknown) => reason,
    )
    expect(error).toBeInstanceOf(DocxError)
    expect(error).toMatchObject({ code: 'render-failed', message: 'no' })
    expect((error as DocxError).cause).toBeInstanceOf(Error)
  })
})
