<script setup>
import { computed, onMounted, watch } from 'vue'
import { tasksApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import TaskTable from '@/components/tasks/TaskTable.vue'
import { useTasksStore } from '@/store/tasks'

const tasks = useTasksStore()
const { data, loading, error, run } = useRequest(tasksApi.list)
const { filters, applied, activeCount, reset } = useQueryFilters({
  search: '',
  status: '',
  priority: '',
  projectId: 0,
  scope: 'all',
  mine: '1',
  page: 1,
  pageSize: 10,
  sort: 'date',
  order: 'desc',
})

const scopes = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
]

const load = () => run({ ...applied.value, scope: applied.value.scope === 'all' ? undefined : applied.value.scope }).catch(() => {})
onMounted(load)
watch(applied, load)
watch(() => tasks.revision, load)

const counts = computed(() => data.value?.statusCounts ?? [])

const pagination = computed(() => {
  if (!data.value) return false
  return {
    current: data.value.page,
    pageSize: data.value.pageSize,
    total: data.value.total,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50'],
    showTotal: (total) => `${total} tasks`,
  }
})

function onTableChange({ page, pageSize, sort, order }) {
  Object.assign(filters, { page: page ?? 1, pageSize: pageSize ?? 10, sort: sort ?? 'date', order: order ?? 'desc' })
}
</script>

<template>
  <base-card flush>
    <template #header>
      <div class="flex flex-wrap items-center gap-3">
        <a-segmented v-model:value="filters.scope" :options="scopes" />
        <a-segmented
          v-model:value="filters.mine"
          :options="[
            { value: '1', label: 'Assigned to me' },
            { value: '0', label: 'All visible' },
          ]"
        />
      </div>
    </template>
    <template #extra>
      <span v-for="item in counts" :key="item.key" class="hidden items-center gap-1.5 text-xs text-muted lg:flex">
        <span class="size-2 rounded-full" :style="{ backgroundColor: item.color }" /> {{ item.label }} {{ item.count }}
      </span>
    </template>
    <div class="px-5 pt-4 pb-3">
      <task-filters v-model="filters" :fields="['search', 'status', 'priority', 'project']" :active-count="activeCount" @reset="reset" />
    </div>
    <async-state :loading="false" :error="error" @retry="load">
      <task-table :tasks="data?.items ?? []" :loading="loading" :sort="applied" :pagination="pagination" @change="onTableChange" />
    </async-state>
  </base-card>
</template>
