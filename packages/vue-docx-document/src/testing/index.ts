// Helpers for testing document components. Not part of the main entry: import this from
// `vue-docx-document/testing`.
import type { Component } from 'vue'

import { renderToBuffer } from '../core/docx'
import { readParts } from './zip'

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" }

/** The `w:t` texts of a part, in order, with the XML entities decoded. */
const textsOf = (xml: string): string => {
  const parts = [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(([, text]) => text ?? '')
  return parts.join('').replace(/&(amp|lt|gt|quot|apos);/g, (entity) => ENTITIES[entity] ?? entity)
}

/** Renders the component and returns the XML and relationship parts of the file, keyed by path. */
export const renderToParts = async (
  component: Component,
  props?: Record<string, unknown>,
): Promise<Record<string, string>> => readParts(await renderToBuffer(component, props))

/** Renders the component and returns the visible text of the body, one line per paragraph. */
export const renderToText = async (component: Component, props?: Record<string, unknown>): Promise<string> => {
  const xml = (await renderToParts(component, props))['word/document.xml'] ?? ''
  // The last piece after the final paragraph holds the section properties, not text.
  return xml
    .split('</w:p>')
    .slice(0, -1)
    .map((paragraph) => textsOf(paragraph))
    .join('\n')
}
