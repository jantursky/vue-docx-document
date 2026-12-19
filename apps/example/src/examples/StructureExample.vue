<script setup lang="ts">
import { ref } from 'vue'
import { DocxDownloadButton, DocxPreview } from 'vue-docx-document'

import { useFitScale } from '../ui/fitScale'
import StructureDocument from './StructureDocument.vue'

const title = ref('Structure')
const viewer = ref<HTMLElement | null>(null)
const scale = useFitScale(viewer)
</script>

<template>
  <div class="split">
    <div class="stack">
      <label class="field">
        <span>Title</span>
        <input v-model="title" type="text" />
      </label>
      <DocxDownloadButton
        class="button button-primary"
        :document="StructureDocument"
        :document-props="{ title }"
        file-name="structure.docx"
      />
      <p class="note">Two sections, columns, a bookmark link, a first-page and an even-page header.</p>
    </div>
    <div ref="viewer" class="viewer" role="region" aria-label="Structure preview" tabindex="0">
      <DocxPreview
        :document="StructureDocument"
        :document-props="{ title }"
        :scale="scale"
        label="Structure document"
      />
    </div>
  </div>
</template>
