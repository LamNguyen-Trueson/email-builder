<script setup lang="ts">
import type { ListBlock } from '../../types/emailSchema'

defineProps<{
  block: ListBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-list"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <ul
      class="list-preview"
      :style="{
        color: block.props.color,
        fontSize: block.props.fontSize,
        padding: block.props.padding,
      }"
    >
      <li
        v-for="(item, idx) in block.props.items"
        :key="`${block.id}-item-${idx}`"
      >
        {{ item || `Item ${idx + 1}` }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.block-list {
  border-radius: 4px;
}
.block-list.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.list-preview {
  margin: 0;
}
</style>
