<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: [Object, Error], default: null },
  empty: { type: Boolean, default: false },
  emptyText: { type: String, default: 'Nothing here yet' },
  rows: { type: Number, default: 4 },
  ready: { type: Boolean, default: true },
})

defineEmits(['retry'])
</script>

<template>
  <a-result v-if="error" status="warning" :title="error.status === 403 ? 'No access' : 'Could not load data'" :sub-title="error.message">
    <template #extra>
      <a-button type="primary" @click="$emit('retry')">Try again</a-button>
    </template>
  </a-result>
  <a-skeleton v-else-if="loading && !ready" active :paragraph="{ rows }" />
  <a-spin v-else :spinning="loading" :delay="150">
    <slot v-if="!empty" />
    <a-empty v-else :description="emptyText" class="py-8">
      <slot name="empty-action" />
    </a-empty>
  </a-spin>
</template>
