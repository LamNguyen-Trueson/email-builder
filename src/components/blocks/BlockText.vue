<script setup lang="ts">
import type { TextBlock } from '../../types/emailSchema'

defineProps<{
  block: TextBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-text"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <div
      class="text-content"
      :style="{
        fontSize: block.props.fontSize,
        fontFamily: block.props.fontFamily,
        color: block.props.color,
        textAlign: block.props.textAlign,
        lineHeight: block.props.lineHeight,
        padding: block.props.padding,
      }"
    >
      {{ block.props.content || 'Empty text' }}
    </div>
  </div>
</template>

<style scoped>
.block-text {
  min-height: 24px;
  outline: none;
  border-radius: 4px;
}
.block-text.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.text-content {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
