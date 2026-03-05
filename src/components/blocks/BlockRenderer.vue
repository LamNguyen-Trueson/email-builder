<script setup lang="ts">
import type { EmailBlock } from '../../types/emailSchema'
import BlockText from './BlockText.vue'
import BlockImage from './BlockImage.vue'
import BlockGif from './BlockGif.vue'
import BlockButton from './BlockButton.vue'
import BlockDivider from './BlockDivider.vue'
import BlockSpacer from './BlockSpacer.vue'
import BlockList from './BlockList.vue'
import BlockTable from './BlockTable.vue'
import BlockVideo from './BlockVideo.vue'
import BlockRow from './BlockRow.vue'

defineProps<{
  block: EmailBlock
  selectedId?: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
  reorderBody: [newOrder: EmailBlock[]]
  reorderColumn: [rowId: string, columnIndex: number, newOrder: EmailBlock[]]
  dropInColumn: [rowId: string, columnIndex: number, block: EmailBlock, index?: number]
}>()
</script>

<template>
  <!-- Single root required: Sortable.js tracks draggable items by DOM element.
       A multi-root (Fragment) component breaks its index-to-data mapping. -->
  <div class="block-renderer">
    <div
      v-if="block.type === 'text'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockText
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'image'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockImage
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'button'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockButton
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'divider'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockDivider
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'spacer'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockSpacer
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'gif'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockGif
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'list'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockList
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'table'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockTable
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <div
      v-else-if="block.type === 'video'"
      class="block-wrapper"
      @click.stop="emit('select', block.id)"
    >
      <BlockVideo
        :block="block"
        :selected="selectedId === block.id"
      />
    </div>
    <BlockRow
      v-else-if="block.type === 'row'"
      :block="block"
      :selected="selectedId === block.id"
      :selected-id="selectedId"
      @select-block="emit('select', $event)"
      @drop-block="(colIdx, b, idx) => emit('dropInColumn', block.id, colIdx, b, idx)"
      @reorder-column="(colIdx, order) => emit('reorderColumn', block.id, colIdx, order)"
    />
  </div>
</template>

<style scoped>
.block-renderer {
  margin-bottom: 4px;
}
.block-renderer:hover {
  outline: 1px dashed var(--primary, #3b82f6);
  outline-offset: 2px;
  border-radius: 4px;
}
.block-wrapper {
  border-radius: 4px;
}
</style>
