<script setup lang="ts">
import { VueDraggableNext } from 'vue-draggable-next'
import { useEmailStore } from '../../stores/emailStore'
import type { RowBlock, EmailBlock } from '../../types/emailSchema'
import BlockRenderer from './BlockRenderer.vue'

const emailStore = useEmailStore()

const props = defineProps<{
  block: RowBlock
  selected?: boolean
  selectedId?: string | null
}>()

const emit = defineEmits<{
  selectBlock: [id: string]
  dropBlock: [columnIndex: number, block: EmailBlock, index?: number]
  reorderColumn: [columnIndex: number, newOrder: EmailBlock[]]
}>()

function onColumnDrop(e: DragEvent, colIndex: number) {
  e.preventDefault()
  e.stopPropagation()
  const raw = e.dataTransfer?.getData('application/json')
  if (!raw) return
  const columnElement = e.currentTarget as HTMLElement | null
  const draggableContainer = columnElement?.querySelector(
    '.column-draggable'
  ) as HTMLElement | null
  const children = draggableContainer
    ? (Array.from(draggableContainer.children) as HTMLElement[])
    : []
  const dropY = e.clientY
  let insertionIndex = children.length
  for (let i = 0; i < children.length; i++) {
    const child = children[i]
    if (!child) continue
    const rect = child.getBoundingClientRect()
    if (dropY < rect.top + rect.height / 2) {
      insertionIndex = i
      break
    }
  }

  try {
    const data = JSON.parse(raw) as { source?: string; type?: string } | EmailBlock
    if ('source' in data && data.source === 'library' && data.type) {
      const block = emailStore.createBlock(data.type as import('../../types/emailSchema').BlockTypeKey)
      emit('dropBlock', colIndex, block, insertionIndex)
    } else if ('id' in data && 'type' in data) {
      emit('dropBlock', colIndex, data as EmailBlock, insertionIndex)
    }
  } catch (_) {
    // ignore
  }
}

function updateColumnOrder(columnIndex: number, newOrder: EmailBlock[]) {
  emit('reorderColumn', columnIndex, newOrder)
}
</script>

<template>
  <div
    class="block-row"
    :class="{ selected }"
    :data-block-id="block.id"
    @click.stop="emit('selectBlock', block.id)"
  >
    <div class="row-columns">
      <div
        v-for="(col, colIndex) in block.props.columns"
        :key="col.id"
        class="row-column"
        :style="{
          flex: `0 0 ${col.width ?? (100 / block.props.columns.length) + '%'}`,
          maxWidth: col.width ?? (100 / block.props.columns.length) + '%',
          padding: block.props.padding,
          backgroundColor: block.props.backgroundColor && block.props.backgroundColor !== 'transparent' ? block.props.backgroundColor : undefined,
        }"
        @dragover.prevent
        @drop="(e) => onColumnDrop(e, colIndex)"
      >
        <VueDraggableNext
          :model-value="col.components"
          @update:model-value="(newOrder) => updateColumnOrder(colIndex, newOrder)"
          item-key="id"
          :group="{ name: 'editor-blocks', pull: true, put: true }"
          class="column-draggable"
          ghost-class="ghost"
        >
          <BlockRenderer
            v-for="element in col.components"
            :key="element.id"
            :block="element"
            :selected-id="props.selectedId"
            @select="emit('selectBlock', element.id)"
            @reorder-body="() => {}"
            @reorder-column="(_rowId, cIdx, order) => emit('reorderColumn', cIdx, order)"
            @drop-in-column="(_rId, cIdx, b, idx) => emit('dropBlock', cIdx, b, idx)"
          />
        </VueDraggableNext>
      </div>
    </div>
  </div>
</template>

<style scoped>
.block-row {
  border-radius: 6px;
  min-height: 80px;
  margin-bottom: 4px;
}
.block-row.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.row-columns {
  display: flex;
  flex-wrap: nowrap;
  width: 100%;
  gap: 0;
}
.row-column {
  min-height: 60px;
  min-width: 0;
  box-sizing: border-box;
  border: 2px dashed #d1d5db;
  border-radius: 6px;
  padding: 10px;
  background: #fafafa;
  transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
}
.row-column:hover {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.06);
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.2);
}
.row-column:focus-within {
  border-color: #3b82f6;
  background: #fff;
}
.column-draggable {
  min-height: 40px;
}
.column-draggable:empty::before {
  content: 'Drop blocks here';
  display: block;
  color: #9ca3af;
  font-size: 12px;
  padding: 8px 0;
}
.ghost {
  opacity: 0.5;
  background: #dbeafe;
  border-radius: 4px;
}
</style>
