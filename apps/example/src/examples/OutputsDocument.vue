<script setup lang="ts">
import { Document, Paragraph, Section } from 'vue-docx-document'

defineProps<{ name: string }>()
</script>

<template>
  <Document title="Outputs" font="Arial">
    <Section>
      <Paragraph :heading="1" color="#1c1d1f">Outputs for {{ name || 'nobody' }}</Paragraph>
      <Paragraph>The same tree, written in several forms.</Paragraph>
    </Section>
  </Document>
</template>
