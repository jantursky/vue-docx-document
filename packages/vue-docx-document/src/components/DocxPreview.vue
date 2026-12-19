<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onScopeDispose,
  shallowRef,
  useId,
  watch,
  type Component,
  type FunctionalComponent,
} from 'vue'

import { useDocxModel } from '../composables/useDocxModel'
import type { DocxModel, ImageModel } from '../core/model'
import { at } from '../preview/at'
import { buildFlow, type Flow } from '../preview/flow'
import {
  headingPages,
  layoutPages,
  measure,
  mergeMeasurements,
  renderMeasure,
  renderPages,
  signaturesOf,
  type MeasureCache,
  type Signatures,
  type Skip,
} from '../preview/layout'
import type { Page } from '../preview/paginate'
import type { RenderContext } from '../preview/render'

const props = withDefaults(
  defineProps<{
    /** The document component. It's read once, when the preview mounts. */
    document: Component
    documentProps?: Record<string, unknown>
    debounce?: number
    /** Zoom factor. 1 shows pages at their real size in CSS points. */
    scale?: number
    label?: string
  }>(),
  { documentProps: undefined, debounce: 50, scale: 1, label: 'Document preview' },
)

defineSlots<{
  loading?: () => unknown
  error?: (props: { error: unknown }) => unknown
}>()

const { model, loading, error } = useDocxModel(props.document, () => props.documentProps, { debounce: props.debounce })
const id = `docx${useId()}`

const MIME = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml' }

interface Draft {
  model: DocxModel
  flow: Flow
  urls: Map<Uint8Array, string>
  /** Content signatures of the items and footnotes, and the ones already measured, which are not drawn again. */
  signatures: Signatures
  skip: Skip
}

interface Layout extends Draft {
  pages: Page[]
  headingPages: Map<string, string>
}

// A new model is drawn hidden first (the draft), measured, then paginated into the layout on show.
const draft = shallowRef<Draft | null>(null)
const layout = shallowRef<Layout | null>(null)
const measureRoot = shallowRef<HTMLElement | null>(null)
let version = 0
// Heights from the last layout, by content signature. Only what the current document still uses is kept.
let cache: MeasureCache = { items: new Map(), notes: new Map() }

// Fonts that load later change heights, so nothing is cached while one is still loading.
const fontsReady = (): boolean =>
  typeof document === 'undefined' || !('fonts' in document) || document.fonts.status === 'loaded'

const revoke = (urls: Map<Uint8Array, string> | undefined): void => {
  for (const url of urls?.values() ?? []) URL.revokeObjectURL(url)
}

const contextOf = (value: Draft, pages?: Map<string, string>): RenderContext => ({
  model: value.model,
  flow: value.flow,
  id,
  width: 0,
  headingPages: pages,
  image: (image: ImageModel) => {
    let url = value.urls.get(image.data)
    if (!url) {
      url = URL.createObjectURL(new Blob([image.data as BlobPart], { type: MIME[image.type] }))
      value.urls.set(image.data, url)
    }
    return url
  },
})

watch(model, async (value) => {
  if (!value) return
  const current = ++version
  revoke(draft.value?.urls)
  const flow = buildFlow(value)
  const signatures = signaturesOf(flow, value, fontsReady())
  // Anything whose signature was measured before is not drawn again.
  const skip: Skip = { items: new Set(), notes: new Set() }
  for (const [key, sig] of signatures.items) if (sig !== undefined && cache.items.has(sig)) skip.items.add(key)
  for (const [id, sig] of signatures.notes) if (sig !== undefined && cache.notes.has(sig)) skip.notes.add(id)
  const next: Draft = { model: value, flow, urls: new Map(), signatures, skip }
  draft.value = next
  await nextTick()
  if (current !== version || !measureRoot.value) return
  const merged = mergeMeasurements(signatures, cache, measure(measureRoot.value))
  cache = merged.cache
  const pages = layoutPages(flow, merged.measured)
  const previous = layout.value
  layout.value = { ...next, pages, headingPages: headingPages(flow, pages, value) }
  draft.value = null
  if (previous) revoke(previous.urls)
})

onScopeDispose(() => {
  version++
  revoke(draft.value?.urls)
  revoke(layout.value?.urls)
})

const busy = computed(() => loading.value || draft.value !== null)
const message = computed(() => (error.value instanceof Error ? error.value.message : String(error.value)))

// Polite announcement. On error the alert paragraph is the one announcement, so the status stays empty.
const status = computed(() => (error.value ? '' : busy.value ? 'Loading preview' : ''))

// Pages wider than the root get a focusable scroll region, so the keyboard can reach the overflow.
// Widths are CSS points on the page; the root is measured in CSS pixels (4/3 px per pt).
const root = shallowRef<HTMLElement | null>(null)
const rootWidth = shallowRef(0)
let observer: ResizeObserver | undefined
onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !root.value) return
  // Set a frame later: the scroll region changes the layout the observer measures.
  observer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0
    requestAnimationFrame(() => {
      rootWidth.value = width
    })
  })
  observer.observe(root.value)
})
onScopeDispose(() => observer?.disconnect())

const widestPage = computed(() => {
  if (!layout.value) return 0
  const { model, pages } = layout.value
  return Math.max(...pages.map((page) => at(model.sections, page.section).page.width))
})
const scrolls = computed(
  () => layout.value !== null && rootWidth.value > 0 && widestPage.value * props.scale > (rootWidth.value * 3) / 4,
)

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const

// Rendered with h(): pages are built from the model, not from a fixed template.
const Pages: FunctionalComponent = () =>
  layout.value ? renderPages(layout.value.pages, contextOf(layout.value, layout.value.headingPages), props.scale) : null
const Measure: FunctionalComponent = () =>
  draft.value ? renderMeasure(contextOf(draft.value), draft.value.skip) : null
</script>

<template>
  <section
    ref="root"
    data-docx-preview
    :lang="layout?.model.defaults.language"
    :aria-label="label"
    :aria-busy="busy ? 'true' : undefined"
    :data-loading="busy ? '' : undefined"
    :style="{ position: 'relative' }"
  >
    <p role="status" aria-live="polite" data-docx-preview-status :style="visuallyHidden">{{ status }}</p>
    <slot v-if="error" name="error" :error="error">
      <p role="alert" data-docx-preview-error>{{ message }}</p>
    </slot>
    <template v-else-if="layout">
      <div
        v-if="scrolls"
        role="region"
        tabindex="0"
        data-docx-preview-scroll
        :aria-label="`${label} pages`"
        style="overflow-x: auto"
      >
        <Pages />
      </div>
      <Pages v-else />
    </template>
    <slot v-else name="loading" />
    <div
      v-if="draft"
      ref="measureRoot"
      aria-hidden="true"
      data-docx-preview-measure
      :style="{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        overflow: 'hidden',
        visibility: 'hidden',
      }"
    >
      <Measure />
    </div>
  </section>
</template>
