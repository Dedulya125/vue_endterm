<script setup>
defineProps({
  user: { type: Object, required: true },
  size: { type: Number, default: 28 },
  tooltip: { type: Boolean, default: true },
})
</script>

<template>
  <a-tooltip :title="tooltip ? user.name : null">
    <a-avatar
      :size="size"
      :src="user.avatar || undefined"
      :style="{ backgroundColor: user.color, fontSize: `${Math.round(size * 0.38)}px`, fontWeight: 600 }"
    >
      {{ user.initials }}
    </a-avatar>
  </a-tooltip>
</template>
