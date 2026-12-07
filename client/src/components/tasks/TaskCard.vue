<script setup>
import { Clock } from 'lucide-vue-next'
import AvatarGroup from '@/components/ui/AvatarGroup.vue'
import PriorityFlag from '@/components/ui/PriorityFlag.vue'

defineProps({
  task: { type: Object, required: true },
  compact: { type: Boolean, default: false },
  showDate: { type: Boolean, default: false },
})
</script>

<template>
  <router-link
    :to="{ name: 'task', params: { id: task.id } }"
    class="group block rounded-xl border border-line bg-white p-3 text-ink shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:border-primary-200 hover:shadow-[0_6px_16px_rgba(89,59,242,0.08)]"
    :class="{ 'opacity-70': task.status === 'DONE' }"
  >
    <div class="flex items-start gap-2">
      <p class="m-0 line-clamp-2 flex-1 text-[13px] leading-snug font-semibold" :class="{ 'line-through': task.status === 'DONE' }">
        {{ task.title }}
      </p>
    </div>
    <p v-if="task.timeLabel || showDate" class="m-0 mt-1.5 flex items-center gap-1 text-xs text-muted">
      <clock :size="12" />
      <span v-if="showDate">{{ task.shortDateLabel }}</span>
      <span v-if="task.timeLabel">{{ showDate ? '· ' : '' }}{{ task.timeLabel }}</span>
    </p>
    <div class="mt-2.5 flex items-center justify-between gap-2">
      <avatar-group :users="task.assignees" :size="22" :max="compact ? 2 : 3" />
      <priority-flag :label="task.priorityLabel" :color="task.priorityColor" />
    </div>
    <p v-if="!compact && task.project" class="m-0 mt-2 truncate text-[11px] text-muted">{{ task.project.name }}</p>
  </router-link>
</template>
