/** What a `DocxError` is about. Match on this, not on the message, which may change. */
export type DocxErrorCode =
  'unmounted' | 'render-failed' | 'misplaced-element' | 'invalid-value' | 'image-failed' | 'svg-needs-fallback'

export interface DocxErrorOptions {
  /** Where in the document tree the failure is, such as `Document > Section[0] > Table[1] > TableRow[0]`. Empty when unknown. */
  path?: string
  /** The original failure, when there is one. */
  cause?: unknown
}

/** A failure to render or write a document. Its message keeps the `[vue-docx-document]` prefix. */
export class DocxError extends Error {
  readonly code: DocxErrorCode
  /** The node in the document tree that failed, or an empty string when the failure has no tree position. */
  readonly path: string

  constructor(code: DocxErrorCode, message: string, options: DocxErrorOptions = {}) {
    super(message, 'cause' in options ? { cause: options.cause } : undefined)
    this.name = 'DocxError'
    this.code = code
    this.path = options.path ?? ''
  }
}

/** A failure as a `DocxError`. A value that isn't one keeps its text, and the original value as `cause`. */
export const asDocxError = (error: unknown): DocxError => {
  if (error instanceof DocxError) return error
  const message = error instanceof Error ? error.message : String(error)
  return new DocxError('render-failed', message, { cause: error })
}
