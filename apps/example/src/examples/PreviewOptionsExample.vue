<script setup lang="ts">
import { ref } from 'vue'
import { DocxError, DocxPreview } from 'vue-docx-document'

import PreviewOptionsDocument from './PreviewOptionsDocument.vue'

// Zoom above 100% makes the pages wider than the box, so the preview adds a scrollable region.
const zoom = ref(1.5)
const debounce = ref(250)
const broken = ref(false)
</script>

<template>
  <div class="stack">
    <label class="field">
      <span>Zoom: {{ Math.round(zoom * 100) }}%</span>
      <input v-model.number="zoom" type="range" min="0.5" max="2" step="0.25" />
    </label>
    <label class="field">
      <span>Debounce: {{ debounce }} ms</span>
      <input v-model.number="debounce" type="range" min="0" max="1000" step="50" />
    </label>
    <label class="check">
      <input v-model="broken" type="checkbox" />
      <span>Break the image, to see the error slot</span>
    </label>
    <div class="viewer" role="region" aria-label="Preview options preview" tabindex="-1">
      <DocxPreview
        :document="PreviewOptionsDocument"
        :document-props="{ broken }"
        :scale="zoom"
        :debounce="debounce"
        label="Preview options document"
      >
        <template #loading>
          <p class="note">Preparing the pages…</p>
        </template>
        <template #error="{ error }">
          <p class="note" role="alert">
            Could not draw this document{{ error instanceof DocxError ? ` (${error.code})` : '' }}:
            {{ error instanceof Error ? error.message : String(error) }}
          </p>
        </template>
      </DocxPreview>
    </div>
  </div>
</template>
