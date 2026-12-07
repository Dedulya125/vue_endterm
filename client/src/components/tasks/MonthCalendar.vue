<script setup>
defineProps({
  month: { type: Object, required: true },
})
</script>

<template>
  <div class="overflow-hidden rounded-card border border-line bg-white">
    <div class="flex items-center justify-between border-b border-line px-5 py-3">
      <span class="font-semibold text-ink">{{ month.label }}</span>
      <span class="text-sm text-muted">{{ month.summary.total }} tasks · {{ month.summary.progress }}% done</span>
    </div>
    <div class="grid grid-cols-7">
      <div v-for="name in month.weekdays" :key="name" class="border-b border-line py-2 text-center text-xs text-muted">{{ name }}</div>
      <template v-for="row in month.weeks" :key="row.start">
        <router-link
          v-for="cell in row.days"
          :key="cell.date"
          :to="{ name: 'day', params: { date: cell.date } }"
          class="flex min-h-[116px] flex-col gap-1 border-b border-l border-line p-2 text-ink first:border-l-0 hover:bg-canvas"
          :class="{ 'opacity-45': !cell.inMonth, 'bg-primary-50': cell.isToday }"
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
        </router-link>
      </template>
    </div>
  </div>
</template>
