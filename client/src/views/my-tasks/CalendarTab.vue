<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { calendarApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import WeekCalendar from '@/components/tasks/WeekCalendar.vue'
import MonthCalendar from '@/components/tasks/MonthCalendar.vue'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTasksStore } from '@/store/tasks'
import { useTaskModal } from '@/composables/useTaskModal'

const route = useRoute()
const router = useRouter()
const tasks = useTasksStore()
const week = useRequest(calendarApi.week)
const month = useRequest(calendarApi.month)
const taskModal = useTaskModal()
const { filters, applied, activeCount, reset } = useQueryFilters({ search: '', status: '', priority: '', projectId: 0 })

const isMonth = computed(() => route.query.view === 'month')
const current = computed(() => (isMonth.value ? month : week))
const data = computed(() => current.value.data.value)
const pickerValue = computed(() => {
  if (!data.value) return undefined
  return isMonth.value ? `${data.value.month}-01` : data.value.start
})

function load() {
  if (isMonth.value) month.run({ month: route.query.month, ...applied.value }).catch(() => {})
  else week.run({ date: route.params.date, ...applied.value }).catch(() => {})
}

watch([() => route.params.date, () => route.query.view, () => route.query.month, applied], load, { immediate: true })
watch(() => tasks.revision, load)

function goWeek(date) {
  router.push({ name: 'calendar', params: { date }, query: { ...route.query, view: undefined, month: undefined } })
}

function goMonth(value) {
  router.push({ name: 'calendar', params: {}, query: { ...route.query, view: 'month', month: value } })
}

function go(value) {
  if (isMonth.value) goMonth(value?.slice(0, 7))
  else goWeek(value)
}

function setView(value) {
  if (value === 'month') goMonth(pickerValue.value?.slice(0, 7))
  else goWeek(pickerValue.value)
}
</script>

<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <a-segmented
        :value="isMonth ? 'month' : 'week'"
        :options="[
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]"
        @change="setView"
      />
      <a-button-group>
        <a-button aria-label="Previous" @click="go(data?.prev)"><chevron-left :size="16" class="mx-auto" /></a-button>
        <a-button @click="go(undefined)">Today</a-button>
        <a-button aria-label="Next" @click="go(data?.next)"><chevron-right :size="16" class="mx-auto" /></a-button>
      </a-button-group>
      <a-date-picker
        :picker="isMonth ? 'month' : 'week'"
        :value="pickerValue"
        value-format="YYYY-MM-DD"
        :allow-clear="false"
        :format="isMonth ? 'MMMM YYYY' : () => data?.label ?? ''"
        class="w-[230px]"
        @change="go"
      />
    </div>
    <task-filters v-model="filters" :fields="['search', 'status', 'priority']" :active-count="activeCount" @reset="reset" />
  </div>

  <async-state :loading="current.loading.value" :error="current.error.value" :ready="!!data" :rows="12" @retry="load">
    <month-calendar v-if="isMonth && month.data.value" :month="month.data.value" />
    <week-calendar v-else-if="!isMonth && week.data.value" :week="week.data.value" @add="taskModal.create" />
  </async-state>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
