<script setup>
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { calendarApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import MonthCalendar from '@/components/tasks/MonthCalendar.vue'
import { useTasksStore } from '@/store/tasks'

const route = useRoute()
const router = useRouter()
const tasks = useTasksStore()
const { data, loading, error, run } = useRequest(calendarApi.month)
const { filters, applied, activeCount, reset } = useQueryFilters({ search: '', status: '', priority: '' })

function load() {
  run({ month: route.params.month, ...applied.value }).catch(() => {})
}

watch([() => route.params.month, applied], load, { immediate: true })
watch(() => tasks.revision, load)

function go(month) {
  router.push({ name: 'calendar', params: { month }, query: route.query })
}
</script>

<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <a-button-group>
        <a-button aria-label="Previous month" @click="go(data?.prev)"><chevron-left :size="16" class="mx-auto" /></a-button>
        <a-button @click="go(undefined)">Today</a-button>
        <a-button aria-label="Next month" @click="go(data?.next)"><chevron-right :size="16" class="mx-auto" /></a-button>
      </a-button-group>
      <a-date-picker
        picker="month"
        :value="data?.month"
        value-format="YYYY-MM"
        format="MMMM YYYY"
        :allow-clear="false"
        class="w-[230px]"
        @change="go"
      />
    </div>
    <task-filters v-model="filters" :fields="['search', 'status', 'priority']" :active-count="activeCount" @reset="reset" />
  </div>

  <async-state :loading="loading" :error="error" :ready="!!data" :rows="12" @retry="load">
    <month-calendar v-if="data" :month="data" />
  </async-state>
</template>
