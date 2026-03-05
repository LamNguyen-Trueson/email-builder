<script setup lang="ts">
import type { DividerBlock } from '../../types/emailSchema'

defineProps<{
  block: DividerBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-divider"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <hr
      class="divider-line"
      :style="{
        borderColor: block.props.color,
        borderWidth: block.props.thickness,
        margin: block.props.padding || '0',
      }"
    />
  </div>
</template>

<style scoped>
.block-divider {
  border-radius: 4px;
}
.block-divider.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.divider-line {
  border: none;
  border-top-style: solid;
}
</style>
