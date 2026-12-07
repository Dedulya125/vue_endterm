<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AvatarGroup from '@/components/ui/AvatarGroup.vue'
import PriorityFlag from '@/components/ui/PriorityFlag.vue'
import StatusTag from '@/components/ui/StatusTag.vue'

const props = defineProps({
  tasks: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  pagination: { type: [Object, Boolean], default: false },
  sort: { type: Object, default: null },
  hide: { type: Array, default: () => [] },
  scrollX: { type: Number, default: 860 },
})

const emit = defineEmits(['change'])
const router = useRouter()

const sortOrder = (key) => (props.sort?.sort === key ? (props.sort.order === 'asc' ? 'ascend' : 'descend') : null)

const columns = computed(() =>
  [
    { key: 'title', title: 'Task Name', dataIndex: 'title', sorter: !!props.sort, sortOrder: sortOrder('title'), ellipsis: true, width: '30%' },
    { key: 'priority', title: 'Priority', sorter: !!props.sort, sortOrder: sortOrder('priority'), width: 110 },
    { key: 'date', title: 'Due Date', sorter: !!props.sort, sortOrder: sortOrder('date'), width: 150 },
    { key: 'project', title: 'Project', ellipsis: true },
    { key: 'assignees', title: 'Assigned To', width: 130 },
    { key: 'status', title: 'Status', sorter: !!props.sort, sortOrder: sortOrder('status'), width: 140 },
  ].filter((column) => !props.hide.includes(column.key)),
)

function onChange(pagination, _filters, sorter) {
  emit('change', {
    page: pagination?.current,
    pageSize: pagination?.pageSize,
    sort: sorter?.order ? sorter.columnKey : undefined,
    order: sorter?.order ? (sorter.order === 'ascend' ? 'asc' : 'desc') : undefined,
  })
}

const rowProps = (task) => ({
  class: 'cursor-pointer',
  onClick: () => router.push({ name: 'task', params: { id: task.id } }),
})
</script>

<template>
  <a-table
    :columns="columns"
    :data-source="tasks"
    :loading="loading"
    :pagination="pagination"
    :custom-row="rowProps"
    row-key="id"
    size="middle"
    :scroll="{ x: scrollX }"
    class="[&_.ant-table-pagination]:px-5 [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_th]:bg-[#fafafc] [&_th]:text-[13px] [&_th]:font-medium [&_th]:text-muted [&_th:first-child]:pl-5 [&_th:last-child]:pr-5"
    @change="onChange"
  >
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'title'">
        <div class="flex min-w-0 items-center gap-2.5">
          <span class="truncate font-medium text-ink" :class="{ 'text-muted line-through': record.status === 'DONE' }">{{ record.title }}</span>
        </div>
      </template>
      <template v-else-if="column.key === 'priority'">
        <priority-flag :label="record.priorityLabel" :color="record.priorityColor" />
      </template>
      <template v-else-if="column.key === 'date'">
        <span :class="record.isOverdue ? 'font-medium text-[#F04438]' : 'text-muted'">{{ record.dateLabel }}</span>
        <span v-if="record.timeLabel" class="block text-xs text-muted">{{ record.timeLabel }}</span>
      </template>
      <template v-else-if="column.key === 'project'">
        <span class="text-muted">{{ record.project?.name ?? '–' }}</span>
      </template>
      <template v-else-if="column.key === 'assignees'">
        <avatar-group :users="record.assignees" />
      </template>
      <template v-else-if="column.key === 'status'">
        <status-tag :label="record.statusLabel" :color="record.statusColor" />
      </template>
    </template>
  </a-table>
</template>
