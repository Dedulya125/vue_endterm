<script setup>
import { Flag } from 'lucide-vue-next'

defineProps({
  label: { type: String, required: true },
  color: { type: String, required: true },
})
</script>

<template>
  <span class="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-ink">
    <flag :size="13" :color="color" :fill="color" />
    {{ label }}
  </span>
</template>
