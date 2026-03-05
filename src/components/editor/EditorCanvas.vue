<script setup lang="ts">
import { computed } from 'vue'
import { VueDraggableNext } from 'vue-draggable-next'
import { storeToRefs } from 'pinia'
import { useEmailStore } from '../../stores/emailStore'
import type { EmailBlock } from '../../types/emailSchema'
import BlockRenderer from '../blocks/BlockRenderer.vue'

const emailStore = useEmailStore()
const { schema, selectedBlockId } = storeToRefs(emailStore)

// VueDraggableNext's render() only calls this.$slots.default — it ignores any
// named slot (like the #item slot we were using before). Items must be placed as
// direct children (default slot) via v-for so the render function actually sees them.
//
// This writable computed bridges the store: the getter feeds the v-for, and the
// setter is called by VueDraggableNext's update:modelValue when Sortable reorders.
const localBody = computed<EmailBlock[]>({
  get: () => schema.value?.body ?? [],
  set: (val: EmailBlock[]) => emailStore.reorderBody(val),
})

function onCanvasDrop(e: DragEvent) {
  e.preventDefault()
  const raw = e.dataTransfer?.getData('application/json')
  if (!raw) return
  try {
    const data = JSON.parse(raw) as { source?: string; type?: string }
    if (data.source === 'library' && data.type) {
      const block = emailStore.createBlock(data.type as import('../../types/emailSchema').BlockTypeKey)
      const bodyElement = (e.currentTarget as HTMLElement | null)?.querySelector(
        '.canvas-body'
      ) as HTMLElement | null

      if (!bodyElement) {
        emailStore.addBlockToBody(block)
        return
      }

      const children = Array.from(bodyElement.children) as HTMLElement[]
      const dropY = e.clientY
      let index = children.length

      for (let i = 0; i < children.length; i++) {
        const child = children[i]
        if (!child) continue
        const rect = child.getBoundingClientRect()
        if (dropY < rect.top + rect.height / 2) {
          index = i
          break
        }
      }

      emailStore.addBlockToBody(block, index)
    }
  } catch (_) {
    // ignore
  }
}

function onSelectBlock(id: string) {
  emailStore.setSelectedBlock(id)
  emailStore.setSelectedColumnPath(null)
}

function onReorderColumn(
  rowId: string,
  columnIndex: number,
  newOrder: EmailBlock[]
) {
  emailStore.reorderColumnComponents(rowId, columnIndex, newOrder)
}

function onDropInColumn(
  rowId: string,
  columnIndex: number,
  block: EmailBlock,
  index?: number
) {
  emailStore.addBlockToColumn(rowId, columnIndex, block, index)
}
</script>

<template>
  <div
    class="editor-canvas"
    @dragover.prevent
    @drop.prevent="onCanvasDrop"
    @click.self="emailStore.setSelectedBlock(null)"
  >
    <div
      class="canvas-inner"
      @click.self="emailStore.setSelectedBlock(null)"
    >
      <!-- Items are rendered as direct default-slot children via v-for.
           VueDraggableNext's render() only reads $slots.default — a named #item
           slot is never called, so items must live here as plain children. -->
      <VueDraggableNext
        v-model="localBody"
        group="editor-blocks"
        class="canvas-body"
        ghost-class="ghost"
      >
        <BlockRenderer
          v-for="block in localBody"
          :key="block.id"
          :block="block"
          :selected-id="selectedBlockId"
          @select="onSelectBlock"
          @reorder-body="emailStore.reorderBody($event)"
          @reorder-column="onReorderColumn"
          @drop-in-column="onDropInColumn"
        />
      </VueDraggableNext>
      <div
        v-if="!localBody.length"
        class="canvas-empty"
      >
        Drop blocks here to build your email
      </div>
    </div>
  </div>
</template>

<style scoped>
.editor-canvas {
  flex: 1;
  min-width: 0;
  overflow: auto;
  background: #9ca3af;
  padding: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}
.canvas-inner {
  width: calc(var(--email-canvas-width, 600px) + (var(--email-canvas-padding, 24px) * 2));
  flex-shrink: 0;
  min-height: 400px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}
.canvas-body {
  min-height: 200px;
  padding: var(--email-canvas-padding, 24px);
}
.canvas-empty {
  position: absolute;
  inset: var(--email-canvas-padding, 24px);
  border: 2px dashed #d1d5db;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 14px;
  pointer-events: none;
}
.editor-canvas .canvas-body:empty ~ .canvas-empty {
  pointer-events: auto;
}
.ghost {
  opacity: 0.4;
  background: #dbeafe;
  border-radius: 4px;
}
</style>
