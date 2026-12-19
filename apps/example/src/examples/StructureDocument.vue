<script setup lang="ts">
import {
  Bookmark,
  Break,
  ColumnBreak,
  Document,
  Footer,
  Header,
  Link,
  PageBreak,
  PageNumber,
  Paragraph,
  Section,
  Tab,
  TextRun,
} from 'vue-docx-document'

defineProps<{ title: string }>()
</script>

<template>
  <Document :title="title" font="Arial" :font-size="10.5" :line-height="1.3" :space-after="8">
    <!-- A cover page with its own first-page header, then a body that continues the page numbers. -->
    <Section :margin="{ top: 72, bottom: 72, left: 72, right: 72, header: 32, footer: 32 }">
      <Header type="first">
        <Paragraph align="center" :size="8" color="#6b7280">Cover: no running header on this page</Paragraph>
      </Header>
      <Header>
        <Paragraph align="right" :size="8" color="#6b7280">{{ title }}</Paragraph>
      </Header>
      <Header type="even">
        <Paragraph align="left" :size="8" color="#6b7280">Even page header</Paragraph>
      </Header>
      <Footer>
        <Paragraph align="center" :size="8" color="#6b7280"
          >Page <PageNumber /> of <PageNumber type="total"
        /></Paragraph>
      </Footer>

      <Paragraph :heading="1">{{ title }}</Paragraph>
      <Paragraph>
        <TextRun bold>Contents.</TextRun>
        <Break />
        <Link anchor="summary">Jump to the summary</Link>
        <Tab />
        <TextRun color="#6b7280">a bookmark link inside the same document</TextRun>
      </Paragraph>
      <PageBreak />

      <Paragraph>
        <Bookmark id="summary"><TextRun bold>Summary.</TextRun></Bookmark>
        The bookmark above is where the link jumps to.
      </Paragraph>
    </Section>

    <!-- A two-column section: the column break moves the text to the second column. -->
    <Section :columns="{ count: 2, space: 24, separator: true }" :margin="{ top: 72, bottom: 72, left: 72, right: 72 }">
      <Paragraph>First column, before the column break.</Paragraph>
      <Paragraph>
        Second column, after it.<ColumnBreak />
        The rest of this paragraph starts a new column.
      </Paragraph>
      <Paragraph color="#6b7280">Columns keep flowing between the two pages of this section.</Paragraph>
    </Section>
  </Document>
</template>
