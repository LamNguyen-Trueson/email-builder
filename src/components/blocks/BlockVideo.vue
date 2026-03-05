<script setup lang="ts">
import type { VideoBlock } from '../../types/emailSchema'

defineProps<{
  block: VideoBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-video"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <a
      class="video-link"
      :href="block.props.videoUrl"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        :src="block.props.thumbnail"
        :alt="block.props.alt || 'Video thumbnail'"
        class="video-thumbnail"
        :style="{
          maxWidth: block.props.width,
          padding: block.props.padding,
          display: 'block',
          marginLeft: block.props.alignment === 'left' ? 0 : 'auto',
          marginRight: block.props.alignment === 'right' ? 0 : 'auto',
        }"
      />
    </a>
  </div>
</template>

<style scoped>
.block-video {
  border-radius: 4px;
}
.block-video.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.video-link {
  display: block;
}
.video-thumbnail {
  max-width: 100%;
  object-fit: cover;
}
</style>
