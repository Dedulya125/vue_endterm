<script setup>
defineProps({
  label: { type: String, required: true },
  color: { type: String, required: true },
  dot: { type: Boolean, default: true },
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
    :style="{ color, backgroundColor: `${color}14` }"
  >
    <span v-if="dot" class="size-1.5 rounded-full" :style="{ backgroundColor: color }" />
    {{ label }}
  </span>
</template>
