<script setup>
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, LayoutDashboard, List, Plus, Share2, SquareKanban } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useShare } from '@/composables/useShare'
import { useAuthStore } from '@/store/auth'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const share = useShare()
const taskModal = useTaskModal()

const tabs = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, to: { name: 'my-tasks' } },
  { key: 'list', label: 'Lists', icon: List, to: { name: 'my-tasks-list' } },
  { key: 'board', label: 'Board', icon: SquareKanban, to: { name: 'my-tasks-board' } },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays, to: { name: 'calendar' } },
]

const active = computed(() => route.meta.tab ?? 'overview')
const tabLabel = (tab) => () => h('span', { class: 'flex items-center gap-1.5' }, [h(tab.icon, { size: 15 }), tab.label])

function newTask() {
  taskModal.create(route.params.date ? { date: route.params.date } : {})
}
</script>

<template>
  <page-header title="My Tasks">
    <template #actions>
      <a-button class="flex items-center gap-1.5" @click="share()"><share-2 :size="15" /> Share Tasks</a-button>
      <a-button type="primary" class="flex items-center gap-1.5" @click="newTask"><plus :size="16" /> New Task</a-button>
    </template>
  </page-header>

  <div class="mb-5 flex items-end justify-between border-b border-line">
    <a-tabs :active-key="active" class="[&_.ant-tabs-nav]:m-0 [&_.ant-tabs-nav]:before:border-0 [&_.ant-tabs-tab]:px-0.5 [&_.ant-tabs-tab]:py-2.5 [&_.ant-tabs-tab]:text-muted" @change="(key) => router.push(tabs.find((t) => t.key === key).to)">
      <a-tab-pane v-for="tab in tabs" :key="tab.key" :tab="tabLabel(tab)" />
    </a-tabs>
    <span v-if="auth.user" class="mb-2.5 hidden items-center gap-2 text-sm text-muted md:flex">
      <user-avatar :user="auth.user" :size="22" :tooltip="false" /> Tasks assigned to me
    </span>
  </div>

  <router-view v-slot="{ Component }">
    <keep-alive :include="['OverviewTab', 'BoardTab']">
      <component :is="Component" />
    </keep-alive>
  </router-view>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
