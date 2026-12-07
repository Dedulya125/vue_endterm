<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from 'lucide-vue-next'
import { tasksApi } from '@/actions/api'
import { useDebouncedRef } from '@/composables/useDebouncedRef'
import { useRequest } from '@/composables/useRequest'
import StatusTag from '@/components/ui/StatusTag.vue'

const router = useRouter()
const input = ref('')
const query = useDebouncedRef('', 300)
const open = ref(false)
const inputRef = ref()
const { data, loading, error, run } = useRequest((search) => tasksApi.list({ search, pageSize: 6, sort: 'date', order: 'desc' }))

watch(input, (value) => {
  query.value = value.trim()
  open.value = !!value.trim()
})

watch(query, (value) => {
  if (value.length >= 2) run(value).catch(() => {})
})

function choose(task) {
  open.value = false
  input.value = ''
  router.push({ name: 'task', params: { id: task.id } })
}

function showAll() {
  open.value = false
  router.push({ name: 'my-tasks-list', query: { search: input.value.trim(), mine: '0' } })
  input.value = ''
}

function onKey(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    inputRef.value?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-click-outside="() => (open = false)" class="relative w-full max-w-[360px]">
    <a-input
      ref="inputRef"
      v-model:value="input"
      placeholder="Search tasks"
      allow-clear
      class="h-10"
      @focus="open = input.trim().length > 0"
      @press-enter="showAll"
    >
      <template #prefix><search :size="16" class="text-muted" /></template>
      <template #suffix>
        <kbd v-if="!input" class="rounded-md border border-line bg-canvas px-1.5 text-[11px] text-muted">Ctrl K</kbd>
      </template>
    </a-input>
    <div
      v-if="open"
      class="absolute top-[calc(100%+6px)] left-0 z-50 w-[420px] rounded-xl border border-line bg-white p-2 shadow-[0_12px_32px_rgba(29,27,40,0.12)]"
    >
      <p v-if="query.length < 2" class="m-0 px-3 py-2 text-sm text-muted">Type at least 2 characters</p>
      <a-spin v-else :spinning="loading" size="small">
        <p v-if="error" class="m-0 px-3 py-2 text-sm text-[#F04438]">{{ error.message }}</p>
        <p v-else-if="data && !data.items.length" class="m-0 px-3 py-2 text-sm text-muted">No tasks found</p>
        <template v-else-if="data">
          <button
            v-for="task in data.items"
            :key="task.id"
            class="flex w-full items-center gap-3 rounded-lg border-0 bg-transparent px-3 py-2 text-left hover:bg-canvas"
            @click="choose(task)"
          >
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-medium text-ink">{{ task.title }}</span>
              <span class="block text-xs text-muted">{{ task.dateLabel }} · {{ task.project?.name ?? 'No project' }}</span>
            </span>
            <status-tag :label="task.statusLabel" :color="task.statusColor" />
          </button>
          <button
            v-if="data.total > data.items.length"
            class="mt-1 w-full rounded-lg border-0 bg-transparent px-3 py-2 text-left text-sm font-medium text-primary hover:bg-primary-50"
            @click="showAll"
          >
            Show all {{ data.total }} results
          </button>
        </template>
      </a-spin>
    </div>
  </div>
</template>
