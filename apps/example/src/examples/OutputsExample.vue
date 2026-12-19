<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  createDocx,
  DOCX_MIME,
  downloadDocx,
  renderToBase64,
  renderToBlob,
  renderToBuffer,
  renderToModel,
  saveBlob,
  toPoints,
  useDocx,
  useDocxModel,
  writeModel,
} from 'vue-docx-document'

import OutputsDocument from './OutputsDocument.vue'

const name = ref('Ada')
const props = computed(() => ({ name: name.value }))

// useDocx renders a Blob and an object URL that follows the props; useDocxModel resolves the tree only.
const file = useDocx(OutputsDocument, props, { debounce: 200 })
const model = useDocxModel(OutputsDocument, props, { debounce: 200 })

const bytes = ref<Uint8Array | null>(null)
const base64 = ref('')
const writtenBytes = ref<number | null>(null)
const blobBytes = ref<number | null>(null)
const docxObject = ref('')

const run = async () => {
  const input = props.value
  blobBytes.value = (await renderToBlob(OutputsDocument, input)).size
  bytes.value = await renderToBuffer(OutputsDocument, input)
  base64.value = await renderToBase64(OutputsDocument, input)
  // The same bytes, written from a resolved model.
  writtenBytes.value = (await writeModel(await renderToModel(OutputsDocument, input), 'uint8array')).length
  // toDocx() hands back the docx Document before it is packed.
  const instance = createDocx(OutputsDocument, input)
  docxObject.value = (await instance.toDocx()).constructor.name
  instance.unmount()
}

const save = () => {
  if (file.blob.value) saveBlob(file.blob.value, 'outputs.docx')
}

// Renders and saves in one call.
const download = () => downloadDocx(OutputsDocument, props.value, 'outputs.docx')
</script>

<template>
  <div class="stack">
    <label class="field">
      <span>Name</span>
      <input v-model="name" type="text" />
    </label>
    <div class="actions">
      <button type="button" class="button button-primary" :disabled="file.loading.value" @click="run">
        Run the outputs
      </button>
      <button type="button" class="button" :disabled="!file.blob.value" @click="save">Save with saveBlob</button>
      <button type="button" class="button" @click="download">Render and save with downloadDocx</button>
    </div>
    <dl class="outputs">
      <dt>useDocx blob</dt>
      <dd>{{ file.blob.value ? `${file.blob.value.size} bytes, ${DOCX_MIME}` : 'rendering…' }}</dd>
      <dt>useDocxModel sections</dt>
      <dd>{{ model.model.value ? model.model.value.sections.length : 'resolving…' }}</dd>
      <dt>renderToBlob</dt>
      <dd>{{ blobBytes !== null ? `${blobBytes} bytes` : 'not run yet' }}</dd>
      <dt>renderToBuffer</dt>
      <dd>
        {{ bytes ? `${bytes.length} bytes, starts with ${String.fromCharCode(bytes[0]!, bytes[1]!)}` : 'not run yet' }}
      </dd>
      <dt>renderToBase64</dt>
      <dd>{{ base64 ? `starts with ${base64.slice(0, 5)}` : 'not run yet' }}</dd>
      <dt>writeModel</dt>
      <dd>{{ writtenBytes !== null ? `${writtenBytes} bytes from the model` : 'not run yet' }}</dd>
      <dt>toDocx</dt>
      <dd>{{ docxObject || 'not run yet' }}</dd>
      <dt>toPoints</dt>
      <dd>{{ toPoints('2.5cm').toFixed(1) }} pt for a 2.5 cm margin</dd>
    </dl>
  </div>
</template>
