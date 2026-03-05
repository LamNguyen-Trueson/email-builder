<script setup lang="ts">
import type { ImageBlock } from '../../types/emailSchema'

defineProps<{
  block: ImageBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-image"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <img
      :key="block.props.src"
      :src="block.props.src"
      :alt="block.props.alt"
      class="img-preview"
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
.block-image {
  border-radius: 4px;
  overflow: hidden;
}
.block-image.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.img-preview {
  max-width: 100%;
  object-fit: contain;
}
</style>
