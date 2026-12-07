<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight, Target } from 'lucide-vue-next'
import { calendarApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import TaskCard from '@/components/tasks/TaskCard.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import { useTasksStore } from '@/store/tasks'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const route = useRoute()
const router = useRouter()
const tasks = useTasksStore()
const week = useRequest(calendarApi.week)
const month = useRequest(calendarApi.month)
const taskModal = useTaskModal()
const { filters, applied, activeCount, reset } = useQueryFilters({ search: '', status: '', priority: '', projectId: 0 })

const view = computed(() => (route.query.view === 'month' ? 'month' : 'week'))
const current = computed(() => (view.value === 'week' ? week : month))

function load() {
  if (view.value === 'week') week.run({ date: route.params.date, ...applied.value }).catch(() => {})
  else month.run({ month: route.query.month, ...applied.value }).catch(() => {})
}

watch([() => route.params.date, () => route.query.view, () => route.query.month, applied], load, { immediate: true })
watch(() => tasks.revision, load)

function goWeek(date) {
  router.push({ name: 'calendar', params: { date }, query: { ...route.query, view: undefined, month: undefined } })
}

function goMonth(value) {
  router.push({ name: 'calendar', params: {}, query: { ...route.query, view: 'month', month: value } })
}

function setView(value) {
  if (value === 'month') goMonth(week.data.value?.start.slice(0, 7))
  else goWeek(month.data.value ? `${month.data.value.month}-01` : undefined)
}

function goToday() {
  if (view.value === 'week') goWeek(undefined)
  else goMonth(undefined)
}

function pick(value) {
  if (!value) return
  if (view.value === 'week') goWeek(value)
  else goMonth(value.slice(0, 7))
}

function openDay(date) {
  router.push({ name: 'day', params: { date } })
}
</script>

<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <a-segmented :value="view" :options="[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]" @change="setView" />
      <a-button-group>
        <a-button aria-label="Previous" @click="view === 'week' ? goWeek(week.data.value?.prev) : goMonth(month.data.value?.prev)">
          <chevron-left :size="16" class="mx-auto" />
        </a-button>
        <a-button @click="goToday">Today</a-button>
        <a-button aria-label="Next" @click="view === 'week' ? goWeek(week.data.value?.next) : goMonth(month.data.value?.next)">
          <chevron-right :size="16" class="mx-auto" />
        </a-button>
      </a-button-group>
      <a-date-picker
        :picker="view"
        :value="view === 'week' ? week.data.value?.start : month.data.value ? `${month.data.value.month}-01` : undefined"
        value-format="YYYY-MM-DD"
        :allow-clear="false"
        :format="view === 'week' ? () => week.data.value?.label ?? '' : 'MMMM YYYY'"
        class="w-[230px]"
        @change="pick"
      />
    </div>
    <task-filters v-model="filters" :fields="['search', 'status', 'priority']" :active-count="activeCount" @reset="reset" />
  </div>

  <async-state :loading="current.loading.value" :error="current.error.value" :ready="!!current.data.value" :rows="12" @retry="load">
    <div v-if="view === 'week' && week.data.value" class="overflow-hidden rounded-card border border-line bg-white">
      <div class="flex items-center justify-between border-b border-line px-5 py-3">
        <span class="font-semibold text-ink">{{ week.data.value.label }}</span>
        <span class="text-sm text-muted">
          {{ week.data.value.summary.total }} tasks · {{ week.data.value.summary.done }} done · {{ week.data.value.summary.overdue }} overdue
        </span>
      </div>
      <div class="overflow-x-auto">
        <div class="grid min-w-[1060px] grid-cols-[72px_repeat(7,minmax(0,1fr))]">
          <div class="border-b border-line" />
          <button
            v-for="day in week.data.value.days"
            :key="day.date"
            class="flex cursor-pointer flex-col items-center gap-0.5 border-0 border-b border-l border-line bg-transparent px-2 py-3 hover:bg-canvas"
            :class="{ 'bg-primary-50': day.isToday }"
            @click="openDay(day.date)"
          >
            <span class="text-xs" :class="day.isToday ? 'text-primary' : 'text-muted'">{{ day.weekday }}</span>
            <span class="text-lg leading-tight font-semibold" :class="day.isToday ? 'text-primary' : 'text-ink'">{{ day.dayNumber }}</span>
            <a-progress :percent="day.summary.progress" :show-info="false" size="small" :stroke-color="day.isToday ? '#593BF2' : '#B07CFF'" class="m-0 w-14" />
            <span class="text-[11px] text-muted">{{ day.summary.done }}/{{ day.summary.total }} done</span>
          </button>

          <template v-if="week.data.value.hasUnscheduled">
            <div class="border-b border-line px-2 py-3 text-right text-[11px] text-muted">Any time</div>
            <div v-for="day in week.data.value.days" :key="`any-${day.date}`" class="flex flex-col gap-2 border-b border-l border-line p-2">
              <task-card v-for="task in day.unscheduled" :key="task.id" :task="task" compact />
            </div>
          </template>

          <template v-for="slot in week.data.value.slots" :key="slot.hour">
            <div class="border-b border-line px-2 py-3 text-right text-xs whitespace-nowrap text-muted">{{ slot.label }}</div>
            <div
              v-for="(cell, index) in slot.cells"
              :key="cell.date"
              class="group relative flex min-h-[72px] flex-col gap-2 border-b border-l border-line p-2"
              :class="{ 'bg-[#FCFBFF]': week.data.value.days[index].isToday }"
            >
              <task-card v-for="task in cell.tasks" :key="task.id" :task="task" compact />
              <button
                v-if="!cell.tasks.length"
                class="absolute inset-1 hidden rounded-lg border border-dashed border-primary-200 bg-transparent text-xs text-primary group-hover:block"
                @click="taskModal.create({ date: cell.date, startTime: slot.hour })"
              >
                + Add
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <div v-else-if="view === 'month' && month.data.value" class="flex flex-col gap-4">
      <router-link
        v-if="month.data.value.goals.goals.length"
        :to="{ name: 'goals', params: { year: month.data.value.month.slice(0, 4) } }"
        class="flex flex-wrap items-center gap-4 rounded-card border border-line bg-white px-5 py-4 text-ink hover:border-primary-200"
      >
        <span class="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary"><target :size="18" /></span>
        <div class="min-w-0 flex-1">
          <p class="m-0 text-xs text-muted">Goals for {{ month.data.value.label }}</p>
          <div class="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            <span v-for="goal in month.data.value.goals.goals" :key="goal.id" class="flex items-center gap-1.5 text-sm" :class="goal.done ? 'text-muted line-through' : 'font-medium'">
              <span class="size-2 rounded-full" :style="{ backgroundColor: goal.statusColor }" /> {{ goal.title }}
            </span>
          </div>
        </div>
        <div class="w-[220px]">
          <div class="flex justify-between text-xs text-muted">
            <span>{{ month.data.value.goals.summary.done }} of {{ month.data.value.goals.summary.total }} done</span>
            <span>{{ month.data.value.goals.summary.progress }}%</span>
          </div>
          <a-progress :percent="month.data.value.goals.summary.progress" stroke-color="#593BF2" :show-info="false" size="small" class="m-0" />
        </div>
      </router-link>

      <div class="overflow-hidden rounded-card border border-line bg-white">
        <div class="flex items-center justify-between border-b border-line px-5 py-3">
          <span class="font-semibold text-ink">{{ month.data.value.label }}</span>
          <span class="text-sm text-muted">{{ month.data.value.summary.total }} tasks · {{ month.data.value.summary.progress }}% done</span>
        </div>
        <div class="grid grid-cols-7">
          <div v-for="name in month.data.value.weekdays" :key="name" class="border-b border-line py-2 text-center text-xs text-muted">{{ name }}</div>
          <template v-for="row in month.data.value.weeks" :key="row.start">
            <button
              v-for="cell in row.days"
              :key="cell.date"
              class="flex min-h-[116px] cursor-pointer flex-col gap-1 border-0 border-b border-l border-line bg-transparent p-2 text-left first:border-l-0 hover:bg-canvas"
              :class="{ 'opacity-45': !cell.inMonth, 'bg-primary-50': cell.isToday }"
              @click="openDay(cell.date)"
            >
              <span class="flex items-center justify-between">
                <span class="grid size-6 place-items-center rounded-full text-[13px] font-semibold" :class="cell.isToday ? 'bg-primary text-white' : 'text-ink'">
                  {{ cell.dayNumber }}
                </span>
                <span v-if="cell.summary.total" class="text-[11px] text-muted">{{ cell.summary.done }}/{{ cell.summary.total }}</span>
              </span>
              <span
                v-for="task in cell.tasks"
                :key="task.id"
                class="flex items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-[11px]"
                :style="{ backgroundColor: `${task.priorityColor}14` }"
              >
                <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: task.priorityColor }" />
                <span class="truncate" :class="task.status === 'DONE' ? 'text-muted line-through' : 'text-ink'">{{ task.title }}</span>
              </span>
              <span v-if="cell.more" class="px-1.5 text-[11px] font-medium text-primary">+{{ cell.more }} more</span>
            </button>
          </template>
        </div>
      </div>
    </div>
  </async-state>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
