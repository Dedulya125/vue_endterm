<script setup>
import { onActivated, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { Plus } from 'lucide-vue-next'
import { tasksApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import TaskCard from '@/components/tasks/TaskCard.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import { useTasksStore } from '@/store/tasks'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const tasks = useTasksStore()
const taskModal = useTaskModal()
const { data, loading, error, run } = useRequest(tasksApi.board)
const { filters, applied, activeCount, reset } = useQueryFilters({ search: '', priority: '', projectId: 0, mine: '1' })
const dragging = ref(null)
const over = ref(null)
const seen = ref(-1)

const load = () => {
  seen.value = tasks.revision
  return run({ ...applied.value }).catch(() => {})
}

onMounted(load)
onActivated(() => {
  if (seen.value !== tasks.revision) load()
})
watch(applied, load)
watch(() => tasks.revision, load)

function onDragStart(task) {
  dragging.value = task
}

async function onDrop(column) {
  over.value = null
  const task = dragging.value
  dragging.value = null
  if (!task || task.status === column.key) return
  if (!task.canEdit) {
    message.warning('You cannot edit this task')
    return
  }
  try {
    await tasks.setStatus(task, column.key)
  } catch (e) {
    message.error(e.message)
  }
}
</script>

<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
    <task-filters v-model="filters" :fields="['search', 'priority', 'project']" :active-count="activeCount" @reset="reset">
      <a-segmented
        v-model:value="filters.mine"
        :options="[
          { value: '1', label: 'Assigned to me' },
          { value: '0', label: 'All visible' },
        ]"
      />
    </task-filters>
    <span v-if="data" class="text-sm text-muted">{{ data.rangeLabel }}</span>
  </div>

  <async-state :loading="loading" :error="error" :ready="!!data" :rows="10" @retry="load">
    <div v-if="data" class="grid gap-4 lg:grid-cols-3">
      <section
        v-for="column in data.columns"
        :key="column.key"
        class="flex min-h-[420px] flex-col rounded-card border bg-[#FAFAFC] transition"
        :class="over === column.key ? 'border-primary bg-primary-50' : 'border-line'"
        @dragover.prevent="over = column.key"
        @dragleave="over = over === column.key ? null : over"
        @drop.prevent="onDrop(column)"
      >
        <header class="flex items-center justify-between px-4 pt-4 pb-3">
          <span class="flex items-center gap-2 font-semibold text-ink">
            <span class="size-3 rounded" :style="{ backgroundColor: column.color }" />
            {{ column.label }}
            <span class="rounded-full bg-white px-2 text-xs font-medium text-muted">{{ column.count }}</span>
          </span>
          <a-tooltip title="Add task">
            <button class="grid size-7 place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-white" @click="taskModal.create({ status: column.key })">
              <plus :size="16" />
            </button>
          </a-tooltip>
        </header>
        <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto px-3 pb-3" style="max-height: 70vh">
          <div v-for="task in column.tasks" :key="task.id" draggable="true" @dragstart="onDragStart(task)" @dragend="dragging = null">
            <task-card :task="task" show-date />
          </div>
          <p v-if="!column.tasks.length" class="m-0 py-8 text-center text-sm text-muted">Drop tasks here</p>
        </div>
      </section>
    </div>
  </async-state>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
