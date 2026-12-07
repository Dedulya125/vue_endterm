<script setup>
import { computed, onMounted, watch } from 'vue'
import { ListTodo, Plus, Share2 } from 'lucide-vue-next'
import { statsApi, tasksApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import { useShare } from '@/composables/useShare'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import StatCard from '@/components/ui/StatCard.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import TaskTable from '@/components/tasks/TaskTable.vue'
import TimelineCard from '@/components/dashboard/TimelineCard.vue'
import UpcomingCard from '@/components/dashboard/UpcomingCard.vue'
import WorkloadCard from '@/components/dashboard/WorkloadCard.vue'
import { useTasksStore } from '@/store/tasks'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const tasks = useTasksStore()
const share = useShare()
const dashboard = useRequest(statsApi.dashboard)
const list = useRequest(tasksApi.list)
const taskModal = useTaskModal()
const { filters, applied, activeCount, reset } = useQueryFilters({
  search: '',
  status: '',
  priority: '',
  projectId: 0,
  page: 1,
  sort: 'date',
  order: 'asc',
})

const cardLinks = {
  total: { name: 'my-tasks-list' },
  overdue: { name: 'my-tasks-list', query: { scope: 'overdue' } },
  open: { name: 'my-tasks-list', query: { status: 'TODO' } },
  completed: { name: 'my-tasks-list', query: { status: 'DONE' } },
}

const loadList = () => list.run({ ...applied.value, from: new Date().toLocaleDateString('en-CA'), pageSize: 8 }).catch(() => {})

onMounted(() => {
  dashboard.run().catch(() => {})
  loadList()
})

watch(applied, loadList)
watch(
  () => tasks.revision,
  () => {
    dashboard.run().catch(() => {})
    loadList()
  },
)

const pagination = computed(() => {
  const data = list.data.value
  if (!data) return false
  return { current: data.page, pageSize: data.pageSize, total: data.total, showSizeChanger: false, size: 'small' }
})

function onTableChange({ page, sort, order }) {
  filters.page = page ?? 1
  filters.sort = sort ?? 'date'
  filters.order = order ?? 'asc'
}
</script>

<template>
  <page-header :title="dashboard.data.value?.title ?? 'Dashboard'">
    <template #actions>
      <a-button class="flex items-center gap-1.5" @click="share()"><share-2 :size="15" /> Share Tasks</a-button>
      <a-button type="primary" class="flex items-center gap-1.5" @click="taskModal.create()"><plus :size="16" /> New Task</a-button>
    </template>
  </page-header>

  <async-state :loading="dashboard.loading.value" :error="dashboard.error.value" :ready="!!dashboard.data.value" :rows="10" @retry="dashboard.run()">
    <div v-if="dashboard.data.value" class="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div class="flex min-w-0 flex-col gap-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <router-link v-for="card in dashboard.data.value.cards" :key="card.key" :to="cardLinks[card.key]" class="block hover:opacity-90">
            <stat-card :item="card" />
          </router-link>
        </div>
        <timeline-card :timeline="dashboard.data.value.timeline" />
      </div>
      <div class="flex min-w-0 flex-col gap-5">
        <workload-card :items="dashboard.data.value.workload" :month-label="dashboard.data.value.monthLabel" />
        <upcoming-card :upcoming="dashboard.data.value.upcoming" />
      </div>
    </div>
  </async-state>

  <base-card title="Task List" :icon="ListTodo" class="mt-5" flush>
    <template #extra>
      <router-link :to="{ name: 'my-tasks-list' }" class="text-sm font-medium">View all</router-link>
    </template>
    <div class="px-5 pt-4 pb-3">
      <task-filters v-model="filters" :active-count="activeCount" @reset="reset" />
    </div>
    <async-state :loading="false" :error="list.error.value" @retry="loadList">
      <task-table :tasks="list.data.value?.items ?? []" :loading="list.loading.value" :sort="applied" :pagination="pagination" @change="onTableChange" />
    </async-state>
  </base-card>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
