<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { theme } from '@/assets/theme'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

const route = useRoute()
const layout = computed(() => {
  if (!route.matched.length) return null
  if (route.meta.layout === 'auth') return AuthLayout
  if (route.meta.public) return 'div'
  return AppLayout
})
</script>

<template>
  <a-config-provider :theme="theme">
    <component :is="layout" v-if="layout">
      <router-view />
    </component>
  </a-config-provider>
</template>
