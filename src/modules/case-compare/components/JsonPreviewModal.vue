<template>
  <a-modal :open="visible" title="JSON 预览" @cancel="emit('update:visible', false)" :footer="null" width="800px">
    <pre style="max-height: 500px; overflow: auto; background: #f5f7fa; padding: 16px; border-radius: 4px; font-size: 13px; font-family: Consolas, Monaco, monospace; white-space: pre-wrap;">{{ json }}</pre>
  </a-modal>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean; json: string }>()
const emit = defineEmits<{ (e: 'update:visible', v: boolean): void }>()
</script>
