<script setup>
import { Search, X } from 'lucide-vue-next'
import { useWorkspaceStore } from '@/store/workspace'

const filters = defineModel({ type: Object, required: true })

defineProps({
  fields: { type: Array, default: () => ['search', 'status', 'priority', 'project'] },
  activeCount: { type: Number, default: 0 },
})

defineEmits(['reset'])

const workspace = useWorkspaceStore()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <a-input v-if="fields.includes('search')" v-model:value="filters.search" placeholder="Search task..." allow-clear :style="{ width: '220px' }">
      <template #prefix><search :size="15" class="text-muted" /></template>
    </a-input>
    <a-select
      v-if="fields.includes('status')"
      v-model:value="filters.status"
      :options="[{ value: '', label: 'All statuses' }, ...workspace.options.statuses]"
      class="w-[140px]"
    />
    <a-select
      v-if="fields.includes('priority')"
      v-model:value="filters.priority"
      :options="[{ value: '', label: 'All priorities' }, ...workspace.options.priorities]"
      class="w-[140px]"
    />
    <a-select
      v-if="fields.includes('project')"
      v-model:value="filters.projectId"
      :options="[{ value: 0, label: 'All projects' }, ...workspace.options.projects]"
      class="w-[190px]"
    />
    <a-select
      v-if="fields.includes('assignee')"
      v-model:value="filters.assigneeId"
      :options="[{ value: 0, label: 'Anyone' }, ...workspace.options.users.map((u) => ({ value: u.value, label: u.label }))]"
      class="w-[160px]"
    />
    <slot />
    <a-button v-if="activeCount" type="text" class="flex items-center gap-1 text-muted" @click="$emit('reset')">
      <x :size="14" /> Clear {{ activeCount }}
    </a-button>
  </div>
</template>
