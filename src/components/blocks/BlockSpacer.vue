<script setup lang="ts">
import type { SpacerBlock } from '../../types/emailSchema'

defineProps<{
  block: SpacerBlock
  selected?: boolean
}>()
</script>

<template>
  <div
    class="block-spacer"
    :class="{ selected }"
    :data-block-id="block.id"
  >
    <div
      class="spacer-preview"
      :style="{ height: block.props.height }"
    />
  </div>
</template>

<style scoped>
.block-spacer {
  border-radius: 4px;
}
.block-spacer.selected {
  outline: 2px solid var(--primary, #3b82f6);
  outline-offset: 2px;
}
.spacer-preview {
  background: repeating-linear-gradient(
    -45deg,
    #f0f0f0,
    #f0f0f0 4px,
    #e8e8e8 4px,
    #e8e8e8 8px
  );
  min-height: 4px;
}
</style>
