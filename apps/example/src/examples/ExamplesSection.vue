<script setup lang="ts">
import ExampleCard from './ExampleCard.vue'
import HelloDocument from './HelloDocument.vue?raw'
import InvoiceDocument from './InvoiceDocument.vue?raw'
import InvoiceExample from './InvoiceExample.vue'
import invoiceSource from './InvoiceExample.vue?raw'
import MinimalExample from './MinimalExample.vue'
import minimalSource from './MinimalExample.vue?raw'
import ReportDocument from './ReportDocument.vue?raw'
import ReportExample from './ReportExample.vue'
import reportSource from './ReportExample.vue?raw'
import PreviewOptionsDocument from './PreviewOptionsDocument.vue?raw'
import PreviewOptionsExample from './PreviewOptionsExample.vue'
import previewOptionsSource from './PreviewOptionsExample.vue?raw'
import StructureDocument from './StructureDocument.vue?raw'
import StructureExample from './StructureExample.vue'
import structureSource from './StructureExample.vue?raw'
import OutputsDocument from './OutputsDocument.vue?raw'
import OutputsExample from './OutputsExample.vue'
import outputsSource from './OutputsExample.vue?raw'
</script>

<template>
  <section class="examples" aria-labelledby="examples-title">
    <header class="section-head">
      <p class="eyebrow">Examples</p>
      <h2 id="examples-title">Examples, live</h2>
      <p>
        Each example is a document component plus the page that shows it. The preview is HTML drawn from the same tree
        the Word file is written from. Open <em>View source</em> to read the exact files that run here.
      </p>
      <nav class="chips" aria-label="Examples">
        <a href="#example-minimal">Minimal</a>
        <a href="#example-invoice">Invoice</a>
        <a href="#example-report">Report</a>
        <a href="#example-structure">Structure</a>
        <a href="#example-outputs">Outputs</a>
        <a href="#example-preview">Preview options</a>
      </nav>
    </header>

    <div class="examples-grid">
      <ExampleCard
        id="example-minimal"
        title="Minimal"
        :files="[
          { name: 'HelloDocument.vue', code: HelloDocument },
          { name: 'MinimalExample.vue', code: minimalSource },
        ]"
      >
        <template #description>
          <p>One section and a prop. Type a name and the preview draws it again; the button writes the .docx.</p>
        </template>
        <MinimalExample />
      </ExampleCard>

      <ExampleCard
        id="example-invoice"
        title="Invoice"
        :files="[
          { name: 'InvoiceDocument.vue', code: InvoiceDocument },
          { name: 'InvoiceExample.vue', code: invoiceSource },
        ]"
      >
        <template #description>
          <p>
            A reactive form drives the document: a <code>&lt;Table&gt;</code> with <code>v-for</code> rows, a
            <code>v-if</code> stamp and a computed total.
          </p>
        </template>
        <InvoiceExample />
      </ExampleCard>

      <ExampleCard
        id="example-report"
        title="Report"
        :files="[
          { name: 'ReportDocument.vue', code: ReportDocument },
          { name: 'ReportExample.vue', code: reportSource },
        ]"
      >
        <template #description>
          <p>
            Headings, nested lists, a table with a repeating header row, an image, a table of contents, a footnote, and
            a header and footer with page numbers.
          </p>
        </template>
        <ReportExample />
      </ExampleCard>

      <ExampleCard
        id="example-structure"
        title="Structure"
        :files="[
          { name: 'StructureDocument.vue', code: StructureDocument },
          { name: 'StructureExample.vue', code: structureSource },
        ]"
      >
        <template #description>
          <p>
            Two sections, a two-column section with a <code>&lt;ColumnBreak&gt;</code>, a
            <code>&lt;Bookmark&gt;</code> with a <code>&lt;Link anchor&gt;</code>, a <code>&lt;Break&gt;</code>, a
            <code>&lt;Tab&gt;</code>, a <code>&lt;PageBreak&gt;</code>, and first-page and even-page headers.
          </p>
        </template>
        <StructureExample />
      </ExampleCard>

      <ExampleCard
        id="example-outputs"
        title="Outputs"
        :files="[
          { name: 'OutputsDocument.vue', code: OutputsDocument },
          { name: 'OutputsExample.vue', code: outputsSource },
        ]"
      >
        <template #description>
          <p>
            One document, written as a Blob, bytes, base64 and a <code>docx</code> object, with
            <code>useDocxModel</code>, <code>writeModel</code>, <code>saveBlob</code> and <code>toPoints</code>.
          </p>
        </template>
        <OutputsExample />
      </ExampleCard>

      <ExampleCard
        id="example-preview"
        title="Preview options"
        :files="[
          { name: 'PreviewOptionsDocument.vue', code: PreviewOptionsDocument },
          { name: 'PreviewOptionsExample.vue', code: previewOptionsSource },
        ]"
      >
        <template #description>
          <p>
            <code>&lt;DocxPreview&gt;</code> with a zoom above 100%, a debounce, a custom loading slot and an error
            slot.
          </p>
        </template>
        <PreviewOptionsExample />
      </ExampleCard>
    </div>
  </section>
</template>
