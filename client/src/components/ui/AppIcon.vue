<script setup>
import { computed } from 'vue'
import {
  AlarmClock,
  CalendarClock,
  CircleCheck,
  CircleDashed,
  CirclePlus,
  FolderOpen,
  ListChecks,
  Pencil,
  Target,
  Users,
  Circle,
} from 'lucide-vue-next'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 16 },
})

const icons = {
  'alarm-clock': AlarmClock,
  'calendar-clock': CalendarClock,
  'circle-check': CircleCheck,
  'circle-dashed': CircleDashed,
  'circle-plus': CirclePlus,
  'folder-open': FolderOpen,
  'list-checks': ListChecks,
  pencil: Pencil,
  target: Target,
  users: Users,
}

const component = computed(() => icons[props.name] ?? Circle)
</script>

<template>
  <component :is="component" :size="size" :stroke-width="1.8" />
</template>
