<script setup lang="ts">
import type { ButtonBlock } from '../../types/emailSchema'

defineProps<{
  block: ButtonBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-button"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <span
      class="button-preview"
      :style="{
        backgroundColor: block.props.backgroundColor,
        color: block.props.textColor,
        borderRadius: block.props.borderRadius,
        padding: block.props.padding,
        textAlign: block.props.alignment,
      }"
    >
      {{ block.props.text || 'Button' }}
    </span>
  </div>
</template>

<style scoped>
.block-button {
  border-radius: 4px;
}
.block-button.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.button-preview {
  display: inline-block;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: default;
  pointer-events: none;
}
</style>
