<script setup lang="ts">
type LibraryItemType =
  | 'text'
  | 'image'
  | 'gif'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'list'
  | 'table'
  | 'video'
  | 'row1'
  | 'row2'
  | 'row3'
  | 'row4'

const LIBRARY_ITEMS: { type: LibraryItemType; label: string; icon: string }[] = [
  { type: 'text', label: 'Text', icon: 'T' },
  { type: 'image', label: 'Image', icon: '🖼' },
  { type: 'gif', label: 'GIF', icon: '🎞' },
  { type: 'video', label: 'Video', icon: '▶' },
  { type: 'list', label: 'Bullet List', icon: '•' },
  { type: 'table', label: 'Table', icon: '▦' },
  { type: 'button', label: 'Button', icon: '🔘' },
  { type: 'divider', label: 'Divider', icon: '—' },
  { type: 'spacer', label: 'Spacer', icon: '▢' },
  { type: 'row1', label: '1 Column', icon: '▌' },
  { type: 'row2', label: '2 Columns', icon: '▌▐' },
  { type: 'row3', label: '3 Columns', icon: '▌▐▌' },
  { type: 'row4', label: '4 Columns', icon: '▌▐▌▐' },
]

const emit = defineEmits<{
  dragStart: []
  dragEnd: []
}>()

function onDragStart(evt: DragEvent, item: (typeof LIBRARY_ITEMS)[number]) {
  evt.dataTransfer?.setData(
    'application/json',
    JSON.stringify({ source: 'library', type: item.type })
  )
  evt.dataTransfer!.effectAllowed = 'copy'
  emit('dragStart')
}

function onDragEnd() {
  emit('dragEnd')
}
</script>

<template>
  <div class="component-library">
    <h3 class="library-title">Components</h3>
    <div class="library-section">
      <span class="section-label">Content</span>
      <div class="block-list">
        <div
          v-for="item in LIBRARY_ITEMS.filter((i) => !i.type.startsWith('row'))"
          :key="item.type"
          class="block-item"
          draggable="true"
          @dragstart="onDragStart($event, item)"
          @dragend="onDragEnd"
        >
          <span class="block-icon">{{ item.icon }}</span>
          <span class="block-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
    <div class="library-section">
      <span class="section-label">Layout</span>
      <div class="block-list">
        <div
          v-for="item in LIBRARY_ITEMS.filter((i) => i.type.startsWith('row'))"
          :key="item.type"
          class="block-item"
          draggable="true"
          @dragstart="onDragStart($event, item)"
          @dragend="onDragEnd"
        >
          <span class="block-icon">{{ item.icon }}</span>
          <span class="block-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.component-library {
  padding: 16px;
  background: var(--sidebar-bg, #f8f9fa);
  height: 100%;
  overflow-y: auto;
}
.library-title {
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #1a1a1a);
}
.library-section {
  margin-bottom: 20px;
}
.section-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted, #6b7280);
  margin-bottom: 8px;
}
.block-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.block-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: grab;
  font-size: 13px;
  transition: box-shadow 0.15s, border-color 0.15s;
}
.block-item:hover {
  border-color: var(--primary, #3b82f6);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
}
.block-item:active {
  cursor: grabbing;
}
.block-icon {
  font-size: 18px;
  line-height: 1;
  opacity: 0.9;
}
.block-label {
  font-weight: 500;
  color: var(--text-primary, #1a1a1a);
}
</style>
