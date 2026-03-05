<script setup lang="ts">
import { computed } from 'vue'
import type { TableBlock } from '../../types/emailSchema'

const props = defineProps<{
  block: TableBlock
  selected?: boolean
}>()

const normalizedRows = computed(() => {
  const colCount = Math.max(1, props.block.props.columns || 1)
  return props.block.props.rows.map((row) => {
    const next = [...row]
    while (next.length < colCount) next.push('')
    return next.slice(0, colCount)
  })
})
</script>

<template>
  <div
    class="block-table"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <table class="table-preview">
      <tbody>
        <tr
          v-for="(row, rowIdx) in normalizedRows"
          :key="`${block.id}-row-${rowIdx}`"
        >
          <td
            v-for="(cell, cellIdx) in row"
            :key="`${block.id}-cell-${rowIdx}-${cellIdx}`"
            :style="{
              border: block.props.border,
              padding: block.props.padding,
              backgroundColor: block.props.backgroundColor,
            }"
          >
            {{ cell || `R${rowIdx + 1}C${cellIdx + 1}` }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.block-table {
  border-radius: 4px;
  overflow-x: auto;
}
.block-table.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.table-preview {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
</style>
