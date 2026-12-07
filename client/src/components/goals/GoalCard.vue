<script setup>
import { ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { EllipsisVertical } from 'lucide-vue-next'
import { goalsApi } from '@/actions/api'

const props = defineProps({
  goal: { type: Object, required: true },
  large: { type: Boolean, default: false },
})
const emit = defineEmits(['edit', 'changed'])
const saving = ref(false)

async function toggle(event) {
  saving.value = true
  try {
    await goalsApi.update(props.goal.id, { done: event.target.checked })
    emit('changed')
  } catch (e) {
    message.error(e.message)
  } finally {
    saving.value = false
  }
}

function onMenu({ key }) {
  if (key === 'edit') emit('edit', props.goal)
  if (key === 'delete') {
    Modal.confirm({
      title: 'Delete this goal?',
      content: `“${props.goal.title}” for ${props.goal.periodLabel} will be removed.`,
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        await goalsApi.remove(props.goal.id)
        message.success('Goal deleted')
        emit('changed')
      },
    })
  }
}
</script>

<template>
  <div class="flex items-start gap-3">
    <a-checkbox :checked="goal.done" :disabled="saving" class="mt-0.5" @change="toggle" />
    <div class="min-w-0 flex-1">
      <p class="m-0 font-medium" :class="[large ? 'text-[15px]' : 'text-sm', goal.done ? 'text-muted line-through' : 'text-ink']">{{ goal.title }}</p>
      <p v-if="large && goal.description" class="m-0 mt-0.5 text-sm text-muted">{{ goal.description }}</p>
    </div>
    <span class="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium" :style="{ color: goal.statusColor, backgroundColor: `${goal.statusColor}14` }">
      {{ goal.statusLabel }}
    </span>
    <a-dropdown :trigger="['click']" placement="bottomRight">
      <button
        class="-mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-canvas"
        aria-label="Goal actions"
        @click.stop.prevent
      >
        <ellipsis-vertical :size="16" />
      </button>
      <template #overlay>
        <a-menu @click="onMenu">
          <a-menu-item key="edit">Edit</a-menu-item>
          <a-menu-item key="delete" danger>Delete</a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>
