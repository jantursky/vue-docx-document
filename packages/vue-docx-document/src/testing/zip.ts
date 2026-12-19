import type JSZipClass from 'jszip'

/** The XML and relationship parts of a written .docx, by path. Reads the file with jszip, loaded on first use. */
export const readParts = async (bytes: Uint8Array): Promise<Record<string, string>> => {
  let JSZip: typeof JSZipClass
  try {
    JSZip = (await import('jszip')).default
  } catch (error) {
    throw new Error(
      '[vue-docx-document] vue-docx-document/testing reads the written file with jszip, which is not installed. Install it with: npm install -D jszip',
      { cause: error },
    )
  }
  const zip = await JSZip.loadAsync(bytes)
  const parts: Record<string, string> = {}
  for (const [name, file] of Object.entries(zip.files)) {
    if (!file.dir && /\.(xml|rels)$/.test(name)) parts[name] = await file.async('string')
  }
  return parts
}
