<script setup>
import { CalendarClock } from 'lucide-vue-next'
import BaseCard from '@/components/ui/BaseCard.vue'
import PriorityFlag from '@/components/ui/PriorityFlag.vue'

defineProps({
  upcoming: { type: Object, required: true },
})
</script>

<template>
  <base-card title="Upcoming deadlines" :icon="CalendarClock">
    <template #extra>
      <router-link :to="{ name: 'my-tasks-list', query: { scope: 'upcoming' } }" class="text-sm font-medium">View all</router-link>
    </template>
    <a-empty v-if="!upcoming.items.length" description="Nothing planned ahead" />
    <div v-else class="flex flex-col">
      <router-link
        v-for="item in upcoming.items"
        :key="item.id"
        :to="{ name: 'task', params: { id: item.id } }"
        class="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
      >
        <span class="h-9 w-1 shrink-0 rounded-full" :style="{ backgroundColor: item.color }" />
        <div class="min-w-0 flex-1">
          <p class="m-0 truncate text-sm font-medium text-ink">{{ item.title }}</p>
          <p class="m-0 truncate text-xs text-muted">
            {{ item.dateLabel }}<template v-if="item.timeLabel"> · {{ item.timeLabel }}</template
            ><template v-if="item.project"> · {{ item.project }}</template>
          </p>
        </div>
        <div class="flex shrink-0 flex-col items-end gap-1">
          <span class="rounded-md px-2 py-0.5 text-xs font-medium" :class="item.urgent ? 'bg-[#FFF3EC] text-accent' : 'bg-canvas text-muted'">{{
            item.dueLabel
          }}</span>
          <priority-flag :label="item.priorityLabel" :color="item.priorityColor" />
        </div>
      </router-link>
    </div>
    <p class="m-0 mt-2 text-xs text-muted">{{ upcoming.total }} open tasks ahead</p>
  </base-card>
</template>
