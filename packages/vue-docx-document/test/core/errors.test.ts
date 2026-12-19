import { describe, expect, expectTypeOf, it } from 'vitest'
import { defineComponent, effectScope, h, nextTick, ref, type Ref } from 'vue'

import {
  Document,
  DocxError,
  Image,
  Paragraph,
  renderToModel,
  Section,
  TableCell,
  TableRow,
  type useDocx,
  useDocxModel,
} from '../../src'

describe('DocxError', () => {
  it('carries code, path and cause and extends Error', () => {
    const cause = new TypeError('inner')
    const error = new DocxError('misplaced-element', '[vue-docx-document] <TableRow> must be a direct child.', {
      path: 'Document > Section[0] > Table[1] > TableRow[0]',
      cause,
    })
    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(DocxError)
    expect(error.name).toBe('DocxError')
    expect(error.code).toBe('misplaced-element')
    expect(error.path).toBe('Document > Section[0] > Table[1] > TableRow[0]')
    expect(error.cause).toBe(cause)
    expect(error.message).toBe('[vue-docx-document] <TableRow> must be a direct child.')
  })

  it('defaults path to an empty string and leaves cause unset', () => {
    const error = new DocxError('invalid-value', 'bad')
    expect(error.path).toBe('')
    expect(error).not.toHaveProperty('cause')
  })
})

/** Throws any value, the way a component might. */
const throwValue = (value: unknown): never => {
  throw value
}

const rejection = (error: Promise<unknown>): Promise<DocxError> =>
  error.then(
    () => {
      throw new Error('expected a rejection')
    },
    (reason: unknown) => reason as DocxError,
  )

describe('error paths from a render', () => {
  it('names the path of a misplaced row', async () => {
    const Misplaced = defineComponent({
      setup: () => () =>
        h(Document, null, () =>
          h(Section, null, () => h(TableRow, null, () => h(TableCell, null, () => h(Paragraph, null, () => 'x')))),
        ),
    })
    const error = await rejection(renderToModel(Misplaced))
    expect(error).toBeInstanceOf(DocxError)
    expect(error.code).toBe('misplaced-element')
    expect(error.path).toBe('Document > Section[0] > TableRow[0]')
  })

  it('names the path of a failing image', async () => {
    const Broken = defineComponent({
      setup: () => () => h(Document, null, () => h(Section, null, () => h(Image, { src: 'data:image/png' }))),
    })
    const error = await rejection(renderToModel(Broken))
    expect(error).toBeInstanceOf(DocxError)
    expect(error.code).toBe('image-failed')
    expect(error.path).toBe('Document > Section[0] > Image[0]')
  })
})

describe('a failing component', () => {
  it('keeps a thrown string as the cause', async () => {
    const Throws = defineComponent({
      setup: () => () => h(Document, null, () => h(Section, null, () => h(Paragraph, null, () => throwValue('boom')))),
    })
    const error = await rejection(renderToModel(Throws))
    expect(error).toBeInstanceOf(DocxError)
    expect(error.code).toBe('render-failed')
    expect(error.cause).toBe('boom')
    expect(error.message).toBe('boom')
  })

  it('keeps a thrown Error as the cause with the same message', async () => {
    const original = new RangeError('bad range')
    const Throws = defineComponent({
      setup: () => () =>
        h(Document, null, () =>
          h(Section, null, () =>
            h(Paragraph, null, () => {
              throw original
            }),
          ),
        ),
    })
    const error = await rejection(renderToModel(Throws))
    expect(error).toBeInstanceOf(DocxError)
    expect(error.code).toBe('render-failed')
    expect(error.cause).toBe(original)
    expect(error.message).toBe('bad range')
  })
})

describe('composable errors', () => {
  it('reports a DocxError, then clears it after a successful update', async () => {
    const broken = ref(true)
    const Flaky = defineComponent({
      setup: () => () =>
        h(Document, null, () =>
          h(Section, null, () =>
            h(Paragraph, null, () => {
              if (broken.value) throwValue('boom')
              return 'ok'
            }),
          ),
        ),
    })
    const scope = effectScope()
    const model = scope.run(() => useDocxModel(Flaky, undefined, { debounce: 0 }))!
    expect(await model.update()).toBeNull()
    expect(model.error.value).toBeInstanceOf(DocxError)
    expect(model.error.value?.cause).toBe('boom')
    broken.value = false
    await nextTick()
    expect(await model.update()).not.toBeNull()
    expect(model.error.value).toBeNull()
    scope.stop()
  })
})

describe('error type', () => {
  it('types the composable error as Error or null', () => {
    expectTypeOf<ReturnType<typeof useDocx>['error']>().toEqualTypeOf<Readonly<Ref<Error | null>>>()
    expectTypeOf<ReturnType<typeof useDocxModel>['error']>().toEqualTypeOf<Readonly<Ref<Error | null>>>()
  })
})
