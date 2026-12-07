<script setup>
import { EllipsisVertical } from 'lucide-vue-next'
import AppIcon from './AppIcon.vue'

defineProps({
  item: { type: Object, required: true },
  link: { type: [String, Object], default: null },
  valueLabel: { type: String, default: '' },
})

const tones = {
  violet: { bg: '#F5F2FF', icon: '#593BF2' },
  lilac: { bg: '#FAF0FF', icon: '#B07CFF' },
  lime: { bg: '#F6F8EC', icon: '#7A8F1F' },
  sky: { bg: '#EEF7FB', icon: '#2B95C7' },
  peach: { bg: '#FFF5EF', icon: '#FF692E' },
  white: { bg: '#FFFFFF', icon: '#593BF2' },
}
</script>

<template>
  <div
    class="flex h-full flex-col gap-4 rounded-card border border-line p-4"
    :style="{ backgroundColor: (tones[item.tone] ?? tones.white).bg }"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2.5">
        <span
          class="grid size-8 shrink-0 place-items-center rounded-lg bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
          :style="{ color: (tones[item.tone] ?? tones.white).icon }"
        >
          <app-icon :name="item.icon" :size="16" />
        </span>
        <span class="truncate text-[15px] font-medium text-ink">{{ item.title }}</span>
      </div>
      <a-dropdown v-if="link" :trigger="['click']" placement="bottomRight">
        <button class="grid size-7 place-items-center rounded-md text-muted hover:bg-white/70" aria-label="More">
          <ellipsis-vertical :size="16" />
        </button>
        <template #overlay>
          <a-menu>
            <a-menu-item key="open">
              <router-link :to="link">Open tasks</router-link>
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <span class="text-[28px] leading-none font-semibold tracking-tight text-ink">{{ valueLabel || item.value }}</span>
      <span class="text-[13px] text-muted">{{ item.caption }}</span>
    </div>
  </div>
</template>
