<script setup lang="ts">
import { Document, Image, Paragraph, Section } from 'vue-docx-document'

import { chartImage } from './chart'

// An image with no comma in its data URI cannot be read, so the render fails and the preview shows its error slot.
defineProps<{ broken: boolean }>()
</script>

<template>
  <Document title="Preview options" font="Arial">
    <Section>
      <Paragraph :heading="1" color="#1c1d1f">Preview options</Paragraph>
      <Paragraph>Zoom, debounce and the loading and error slots of the preview.</Paragraph>
      <Image :src="broken ? 'data:image/png' : chartImage" alt="Bar chart of revenue by month" :width="300" />
    </Section>
  </Document>
</template>
