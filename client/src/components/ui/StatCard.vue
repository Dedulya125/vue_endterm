<script setup>
import { computed } from 'vue'
import { AlarmClock, Circle, CircleCheck, CircleDashed, FolderOpen, ListChecks } from 'lucide-vue-next'

const props = defineProps({
  item: { type: Object, required: true },
})

const icons = {
  'alarm-clock': AlarmClock,
  'circle-check': CircleCheck,
  'circle-dashed': CircleDashed,
  'folder-open': FolderOpen,
  'list-checks': ListChecks,
}

const tones = {
  violet: { bg: '#F5F2FF', icon: '#593BF2' },
  lilac: { bg: '#FAF0FF', icon: '#B07CFF' },
  lime: { bg: '#F6F8EC', icon: '#7A8F1F' },
  sky: { bg: '#EEF7FB', icon: '#2B95C7' },
  peach: { bg: '#FFF5EF', icon: '#FF692E' },
  white: { bg: '#FFFFFF', icon: '#593BF2' },
}

const tone = computed(() => tones[props.item.tone] ?? tones.white)
const icon = computed(() => icons[props.item.icon] ?? Circle)
</script>

<template>
  <div class="flex h-full flex-col gap-4 rounded-card border border-line p-4" :style="{ backgroundColor: tone.bg }">
    <div class="flex min-w-0 items-center gap-2.5">
      <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]" :style="{ color: tone.icon }">
        <component :is="icon" :size="16" :stroke-width="1.8" />
      </span>
      <span class="truncate text-[15px] font-medium text-ink">{{ item.title }}</span>
    </div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <span class="text-[28px] leading-none font-semibold tracking-tight text-ink">{{ item.value }}</span>
      <span class="text-[13px] text-muted">{{ item.caption }}</span>
    </div>
  </div>
</template>
