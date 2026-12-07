<script setup>
import { CalendarRange } from 'lucide-vue-next'
import BaseCard from '@/components/ui/BaseCard.vue'

defineProps({
  timeline: { type: Object, required: true },
})

const rowHeight = 52
</script>

<template>
  <base-card title="Timeline Project" :icon="CalendarRange">
    <template #extra>
      <router-link :to="{ name: 'day', params: { date: new Date().toLocaleDateString('en-CA') } }" class="text-xs font-medium">Open today</router-link>
    </template>
    <div class="overflow-x-auto">
      <div class="relative min-w-[760px] px-6">
        <div class="relative mb-3 h-5">
          <span
            v-for="mark in timeline.marks"
            :key="mark.label"
            class="absolute -translate-x-1/2 text-[11px] whitespace-nowrap text-muted"
            :style="{ left: `${mark.left}%` }"
          >
            {{ mark.label }}
          </span>
        </div>
        <div class="relative" :style="{ height: `${timeline.rows * rowHeight + 8}px` }">
          <span
            v-for="mark in timeline.marks"
            :key="`line-${mark.label}`"
            class="absolute top-0 bottom-0 border-l border-dashed border-line"
            :style="{ left: `${mark.left}%` }"
          />
          <div
            v-if="timeline.now"
            class="absolute -top-2 bottom-0 z-10 border-l-2 border-dashed border-primary"
            :style="{ left: `${timeline.now.left}%` }"
          >
            <span class="absolute -top-1.5 -left-[5px] size-2 rounded-full bg-primary" />
          </div>
          <router-link
            v-for="item in timeline.items"
            :key="item.id"
            :to="{ name: 'task', params: { id: item.id } }"
            class="absolute flex h-10 items-center gap-2 overflow-hidden rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:border-primary-200"
            :style="{ left: `${item.left}%`, width: `${item.width}%`, top: `${item.row * rowHeight}px` }"
          >
            <span class="grid size-6 shrink-0 place-items-center rounded-md" :style="{ backgroundColor: `${item.color}1f`, color: item.color }">
              <span class="size-2 rounded-sm" :style="{ backgroundColor: item.color }" />
            </span>
            <span class="truncate" :class="{ 'text-muted line-through': item.done }">{{ item.title }}</span>
          </router-link>
        </div>
        <p v-if="!timeline.items.length" class="m-0 py-6 text-center text-sm text-muted">No scheduled tasks today</p>
      </div>
    </div>
  </base-card>
</template>
