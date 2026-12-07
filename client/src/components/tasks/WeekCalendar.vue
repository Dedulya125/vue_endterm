<script setup>
import TaskCard from './TaskCard.vue'

defineProps({
  week: { type: Object, required: true },
})

const emit = defineEmits(['add'])
</script>

<template>
  <div class="overflow-hidden rounded-card border border-line bg-white">
    <div class="flex items-center justify-between border-b border-line px-5 py-3">
      <span class="font-semibold text-ink">{{ week.label }}</span>
      <span class="text-sm text-muted">{{ week.summary.total }} tasks · {{ week.summary.done }} done · {{ week.summary.overdue }} overdue</span>
    </div>
    <div class="overflow-x-auto">
      <div class="grid min-w-[1060px] grid-cols-[72px_repeat(7,minmax(0,1fr))]">
        <div class="border-b border-line" />
        <router-link
          v-for="day in week.days"
          :key="day.date"
          :to="{ name: 'day', params: { date: day.date } }"
          class="flex flex-col items-center gap-0.5 border-b border-l border-line px-2 py-3 hover:bg-canvas"
          :class="{ 'bg-primary-50': day.isToday }"
        >
          <span class="text-xs" :class="day.isToday ? 'text-primary' : 'text-muted'">{{ day.weekday }}</span>
          <span class="text-lg leading-tight font-semibold" :class="day.isToday ? 'text-primary' : 'text-ink'">{{ day.dayNumber }}</span>
          <a-progress :percent="day.summary.progress" :show-info="false" size="small" :stroke-color="day.isToday ? '#593BF2' : '#B07CFF'" class="m-0 w-14" />
          <span class="text-[11px] text-muted">{{ day.summary.done }}/{{ day.summary.total }} done</span>
        </router-link>

        <template v-if="week.hasUnscheduled">
          <div class="border-b border-line px-2 py-3 text-right text-[11px] text-muted">Any time</div>
          <div v-for="day in week.days" :key="`any-${day.date}`" class="flex flex-col gap-2 border-b border-l border-line p-2">
            <task-card v-for="task in day.unscheduled" :key="task.id" :task="task" compact />
          </div>
        </template>

        <template v-for="slot in week.slots" :key="slot.hour">
          <div class="border-b border-line px-2 py-3 text-right text-xs whitespace-nowrap text-muted">{{ slot.label }}</div>
          <div
            v-for="(cell, index) in slot.cells"
            :key="cell.date"
            class="group relative flex min-h-[72px] flex-col gap-2 border-b border-l border-line p-2"
            :class="{ 'bg-[#FCFBFF]': week.days[index].isToday }"
          >
            <task-card v-for="task in cell.tasks" :key="task.id" :task="task" compact />
            <button
              v-if="!cell.tasks.length"
              class="absolute inset-1 hidden rounded-lg border border-dashed border-primary-200 bg-transparent text-xs text-primary group-hover:block"
              @click="emit('add', { date: cell.date, startTime: slot.hour })"
            >
              + Add
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
