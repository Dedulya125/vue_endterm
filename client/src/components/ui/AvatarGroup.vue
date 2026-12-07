<script setup>
import UserAvatar from './UserAvatar.vue'

defineProps({
  users: { type: Array, default: () => [] },
  size: { type: Number, default: 24 },
  max: { type: Number, default: 3 },
})
</script>

<template>
  <a-avatar-group
    :max-count="max"
    :size="size"
    :max-style="{ color: '#593BF2', backgroundColor: '#F3F0FF', fontSize: '11px', fontWeight: 600 }"
  >
    <user-avatar v-for="user in users" :key="user.id" :user="user" :size="size" />
  </a-avatar-group>
</template>
