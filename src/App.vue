<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useEmailStore } from './stores/emailStore'
import { generateEmailHTML } from './utils/htmlRenderer'
import ComponentLibrary from './components/editor/ComponentLibrary.vue'
import EditorCanvas from './components/editor/EditorCanvas.vue'
import PropertyInspector from './components/inspector/PropertyInspector.vue'

const emailStore = useEmailStore()
const { schema } = storeToRefs(emailStore)

const previewMode = ref(false)
const showExportModal = ref(false)
const exportedHTML = ref('')

function openPreview() {
  previewMode.value = true
}

function closePreview() {
  previewMode.value = false
}

function exportHTML() {
  exportedHTML.value = generateEmailHTML(schema.value)
  showExportModal.value = true
}

function copyExportedHTML() {
  navigator.clipboard.writeText(exportedHTML.value)
}

function closeExportModal() {
  showExportModal.value = false
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">Email Builder</h1>
      <div class="app-actions">
        <button
          type="button"
          class="btn btn-secondary"
          @click="previewMode ? closePreview() : openPreview()"
        >
          {{ previewMode ? 'Edit' : 'Preview' }}
        </button>
        <button
          type="button"
          class="btn btn-primary"
          @click="exportHTML"
        >
          Export HTML
        </button>
      </div>
    </header>

    <div class="app-body">
      <aside
        v-if="!previewMode"
        class="sidebar sidebar-left"
      >
        <ComponentLibrary />
      </aside>

      <main class="main">
        <div
          v-if="previewMode"
          class="preview-container"
        >
          <div class="preview-frame">
            <iframe
              class="preview-iframe"
              :srcdoc="generateEmailHTML(schema)"
              title="Email preview"
            />
          </div>
        </div>
        <EditorCanvas v-else />
      </main>

      <aside
        v-if="!previewMode"
        class="sidebar sidebar-right"
      >
        <PropertyInspector />
      </aside>
    </div>
    <Teleport to="body">
      <div
        v-if="showExportModal"
        class="modal-backdrop"
        @click.self="closeExportModal"
      >
        <div class="modal">
          <div class="modal-header">
            <h2>Exported HTML</h2>
            <button
              type="button"
              class="modal-close"
              aria-label="Close"
              @click="closeExportModal"
            >
              ×
            </button>
          </div>
          <div class="modal-body">
            <textarea
              :value="exportedHTML"
              readonly
              class="export-textarea"
              rows="20"
            />
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-primary"
              @click="copyExportedHTML"
            >
              Copy to clipboard
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.app {
  --email-canvas-width: 600px;
  --email-canvas-padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #fff;
}
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  flex-shrink: 0;
}
.app-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}
.app-actions {
  display: flex;
  gap: 10px;
}
.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}
.btn-primary {
  background: #3b82f6;
  color: #fff;
}
.btn-primary:hover {
  background: #2563eb;
}
.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}
.btn-secondary:hover {
  background: #e5e7eb;
}
.app-body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.sidebar {
  width: 280px;
  flex-shrink: 0;
  border-right: 1px solid #e5e7eb;
  overflow: hidden;
}
.sidebar-right {
  border-right: none;
  border-left: 1px solid #e5e7eb;
}
.main {
  flex: 1 1 0;
  min-width: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
}
.preview-container {
  flex: 1;
  min-height: 0;
  padding: var(--email-canvas-padding, 24px);
  overflow: auto;
  background: #9ca3af;
  display: flex;
  justify-content: center;
  scrollbar-width: none;
}
.preview-container::-webkit-scrollbar {
  display: none;
}
.preview-frame {
  flex-shrink: 0;
  align-self: stretch;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: var(--email-canvas-padding, 24px);
  display: flex;
  flex-direction: column;
}
.preview-iframe {
  width: var(--email-canvas-width, 600px);
  flex: 1;
  min-height: 400px;
  border: none;
  background: #fff;
  display: block;
  scrollbar-width: none;
}
.preview-iframe::-webkit-scrollbar {
  display: none;
}
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  max-width: 90vw;
  width: 700px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}
.modal-header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6b7280;
  line-height: 1;
}
.modal-body {
  padding: 16px;
  overflow: auto;
}
.export-textarea {
  width: 100%;
  font-family: ui-monospace, monospace;
  font-size: 12px;
  resize: vertical;
}
.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
}

.previewiframe {
  -ms-overflow-style: none;
  /* IE and Edge */
  scrollbar-width: none;
  /* Firefox */
  overflow-y: scroll;
  /* Ensures vertical scrolling is enabled */
}

.preview-iframe::-webkit-scrollbar {
  display: none;
  /* Chrome, Safari, Opera */
}
</style>
