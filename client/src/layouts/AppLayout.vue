<script setup>
import { onMounted } from 'vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar from '@/components/layout/AppTopbar.vue'
import { useWorkspaceStore } from '@/store/workspace'

const workspace = useWorkspaceStore()

onMounted(() => workspace.load())
</script>

<template>
  <a-layout class="min-h-screen">
    <app-sidebar />
    <a-layout class="min-w-0">
      <app-topbar />
      <a-layout-content class="px-7 pt-6 pb-10">
        <slot />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>
