<script setup lang="ts">
import type { GifBlock } from '../../types/emailSchema'

defineProps<{
  block: GifBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-gif"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <img
      :src="block.props.src"
      :alt="block.props.alt"
      class="gif-preview"
      :style="{
        maxWidth: block.props.width,
        height: block.props.height === 'auto' ? 'auto' : block.props.height,
        padding: block.props.padding,
        display: 'block',
        marginLeft: block.props.alignment === 'left' ? 0 : 'auto',
        marginRight: block.props.alignment === 'right' ? 0 : 'auto',
      }"
    />
  </div>
</template>

<style scoped>
.block-gif {
  border-radius: 4px;
}
.block-gif.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.gif-preview {
  max-width: 100%;
  object-fit: contain;
}
</style>
