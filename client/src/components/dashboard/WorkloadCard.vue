<script setup>
import { Activity } from 'lucide-vue-next'
import BaseCard from '@/components/ui/BaseCard.vue'

defineProps({
  items: { type: Array, required: true },
  monthLabel: { type: String, default: '' },
})
</script>

<template>
  <base-card title="Workload by status" :icon="Activity">
    <template #extra>
      <span class="text-xs text-muted">{{ monthLabel }}</span>
    </template>
    <div class="grid gap-4 sm:grid-cols-2">
      <div v-for="item in items" :key="item.key" class="rounded-xl border border-line p-4">
        <p class="m-0 text-[15px] font-medium text-ink">{{ item.title }}</p>
        <div class="mt-3 flex items-center justify-between text-xs text-muted">
          <span>{{ item.percent }}% · {{ item.count }} tasks</span>
          <span class="rounded-md border border-line px-1.5 py-0.5">{{ item.daysLabel }}</span>
        </div>
        <div class="mt-2 flex h-8 items-stretch gap-[3px]">
          <span
            v-for="tick in item.ticks"
            :key="tick"
            class="flex-1 rounded-[2px]"
            :style="{ backgroundColor: tick <= item.filled ? item.color : '#ECECF1' }"
          />
        </div>
      </div>
    </div>
  </base-card>
</template>
