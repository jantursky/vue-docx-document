# Changelog

All notable changes to `vue-docx-document` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-19

### Changed

- `DocxPreview` keeps each block's measured height between updates, keyed by its content and column width. Editing one paragraph of a long document measures that paragraph only. Blocks with images, and any layout while a font is still loading, are measured every time.
- Pages outside the viewport skip painting (`content-visibility: auto`) and keep their full size, so the scroll height stays the same.
- Image decoding copies less: data URIs decode into one buffer, a streamed image with a known length is read into one buffer, and type detection reads bytes without building strings. The same error messages and the same 20 MB limit apply.
- The size check has an entry per feature: the whole library, core, and the preview.

## [1.1.2] - 2026-12-19

### Fixed

- 1.1.1 was tagged but its npm publish did not run: the release workflow's end-to-end test failed first. 1.1.2 ships the same library changes, and the demo test that failed is now stable.

## [1.1.1] - 2026-12-19

### Added

- `DocxPreview` announces its state in a polite `role="status"` region: "Loading preview" while it draws, and nothing once it is done. An error is announced once, by the error message, not by the status region.
- `DocxPreview` wraps pages that are wider than its container in a focusable scroll region (`role="region"`, tab stop, named by `label`). The region only appears when the pages overflow, so a preview that fits has no extra tab stop.

## [1.1.0] - 2026-12-19

### Added

- Lenient rendering: with an `onWarn` handler or `strict: false`, a misplaced element (such as text directly in a `<List>`, a `<TableCell>` outside a `<TableRow>` or a `<Paragraph>` outside a `<Section>`), a `<Document>` without a `<Section>` and an image that fails to load are left out with a warning, and the rest of the document is written. Without either option they still throw. `strict: true` rejects the render on the first warning. The render functions, the `DocxInstance` methods, `useDocx` and `useDocxModel` take these options.
- Warnings are `{ code, message, section, element }` objects. Match on `code`: `misplaced-element`, `dropped-text`, `missing-section`, `image-failed`, `unsafe-link` or `missing-bookmark`.
- A `loadImage` option loads image sources that are not data URIs, in place of `fetch`, for files on disk, authenticated assets or a scheme of your own.
- Image URLs time out after 10 seconds. The `imageTimeout` option changes that.
- `DocxError`, an `Error` subclass with a `code` (`render-failed`, `misplaced-element`, `image-failed`, `svg-needs-fallback`, `invalid-value` or `unmounted`), the `path` of the node in the document tree and the original failure as `cause`. Every error from a render is one now, and messages keep their text.
- `WriteOptions.transform(document)` runs once per write, just before the file is packed. Return a replacement `docx` Document to pack instead, or return nothing. A throw rejects the write with a `render-failed` `DocxError`.
- The `vue-docx-document/testing` entry with `renderToText()`, which returns the body text one line per paragraph, and `renderToParts()`, which returns the XML parts of the file. It reads the file with `jszip`, an optional peer dependency. The entry adds 13.49 kB gzip, most of it the library core it renders with; the main entry measures 21.49 kB gzip, within its raised 26 kB budget.

### Changed

- A warning that goes to the console repeats once per render, instead of once per process.
- A failure while rendering reaches the caller as a `DocxError`, with the original value as `cause`. A component that throws a string, not an `Error`, still rejects with its text as the message. Code that matched the error with `instanceof TypeError` should check `error.cause` instead.
- The `error` ref of `useDocx` and `useDocxModel` is typed `Error | null` and holds a `DocxError` for failures from this library.

## [1.0.2] - 2026-11-15

### Changed

- The `vue` peer dependency is back at `^3.5.0`. A dependency update had raised it to `^3.5.45`, which asked consumers on older 3.5 releases to upgrade for no reason. CI tests 3.5.0 and fails if the range moves, and Dependabot no longer bumps it.
- The `docx` engine is updated to 9.15.3.

### Added

- Supported environments are documented, and CI now renders from the packed tarball on Node 20, 22 and 24.

## [1.0.1] - 2026-10-23

### Changed

- The README shows a screenshot of an example and its live preview, and links it to the demo.

## [1.0.0] - 2026-10-23

### Added

- First release.

[Unreleased]: https://github.com/jantursky/vue-docx-document/compare/1.2.0...HEAD
[1.2.0]: https://github.com/jantursky/vue-docx-document/compare/1.1.2...1.2.0
[1.1.2]: https://github.com/jantursky/vue-docx-document/compare/1.1.1...1.1.2
[1.1.1]: https://github.com/jantursky/vue-docx-document/compare/1.1.0...1.1.1
[1.1.0]: https://github.com/jantursky/vue-docx-document/compare/1.0.2...1.1.0
[1.0.2]: https://github.com/jantursky/vue-docx-document/compare/1.0.1...1.0.2
[1.0.1]: https://github.com/jantursky/vue-docx-document/compare/1.0.0...1.0.1
[1.0.0]: https://github.com/jantursky/vue-docx-document/releases/tag/1.0.0
