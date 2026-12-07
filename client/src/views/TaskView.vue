<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { ArrowLeft, CalendarDays, Clock, Flag, FolderOpen, Pencil, Trash2, User } from 'lucide-vue-next'
import { tasksApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useTasksStore } from '@/store/tasks'
import { useWorkspaceStore } from '@/store/workspace'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const props = defineProps({ id: { type: Number, required: true } })
const router = useRouter()
const tasks = useTasksStore()
const workspace = useWorkspaceStore()
const taskModal = useTaskModal()
const { data, loading, error, run } = useRequest(tasksApi.get)

const load = () => run(props.id).catch(() => {})
watch(() => props.id, load, { immediate: true })
watch(() => tasks.revision, load)

async function changeStatus(status) {
  try {
    await tasks.setStatus(data.value, status)
  } catch (e) {
    message.error(e.message)
  }
}

function remove() {
  Modal.confirm({
    title: 'Delete this task?',
    content: `“${data.value.title}” will be removed permanently.`,
    okText: 'Delete',
    okType: 'danger',
    onOk: async () => {
      const task = data.value
      await router.replace({ name: 'day', params: { date: task.date } })
      await tasks.remove(task)
    },
  })
}
</script>

<template>
  <async-state :loading="loading" :error="error" :ready="!!data" :rows="10" @retry="load">
    <template v-if="data">
      <router-link :to="{ name: 'day', params: { date: data.date } }" class="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary">
        <arrow-left :size="15" /> {{ data.dateLabel }}
      </router-link>
      <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div class="flex min-w-0 flex-wrap items-center gap-3">
          <h1 class="m-0 text-[24px] leading-tight font-semibold text-ink">{{ data.title }}</h1>
          <a-tag v-if="data.isOverdue" color="error" class="m-0">Overdue</a-tag>
        </div>
        <div class="flex flex-wrap gap-2">
          <a-button v-if="data.canEdit" class="flex items-center gap-1.5" @click="taskModal.edit(data)"><pencil :size="15" /> Edit</a-button>
          <a-button v-if="data.canDelete" danger class="flex items-center gap-1.5" @click="remove"><trash-2 :size="15" /> Delete</a-button>
        </div>
      </div>

      <div class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div class="flex flex-col gap-5">
          <base-card title="Description">
            <p v-if="data.description" class="m-0 whitespace-pre-line text-ink">{{ data.description }}</p>
            <p v-else class="m-0 text-muted">No description yet.</p>
          </base-card>
          <base-card title="Activity">
            <a-empty v-if="!data.activity.length" description="No activity yet" />
            <a-timeline v-else class="mt-1 -mb-6">
              <a-timeline-item v-for="item in data.activity" :key="item.id" color="#593BF2">
                <span class="font-medium">{{ item.user.name }}</span> {{ item.message }}
                <span class="block text-xs text-muted">{{ item.timeAgo }}</span>
              </a-timeline-item>
            </a-timeline>
          </base-card>
        </div>

        <div class="flex flex-col gap-5">
          <base-card title="Details">
            <a-descriptions :column="1" size="small" :colon="false" :label-style="{ color: '#625F6E', width: '110px' }">
              <a-descriptions-item>
                <template #label
                  ><span class="flex items-center gap-1.5"><calendar-days :size="14" /> Date</span></template
                >
                {{ data.dateLabel }}
              </a-descriptions-item>
              <a-descriptions-item>
                <template #label
                  ><span class="flex items-center gap-1.5"><clock :size="14" /> Time</span></template
                >
                {{ data.timeLabel ?? 'Any time' }}
              </a-descriptions-item>
              <a-descriptions-item>
                <template #label
                  ><span class="flex items-center gap-1.5"><flag :size="14" /> Priority</span></template
                >
                {{ data.priorityLabel }}
              </a-descriptions-item>
              <a-descriptions-item>
                <template #label
                  ><span class="flex items-center gap-1.5"><folder-open :size="14" /> Project</span></template
                >
                <router-link v-if="data.project" :to="{ name: 'project', params: { id: data.project.id } }">{{ data.project.name }}</router-link>
                <span v-else>–</span>
              </a-descriptions-item>
              <a-descriptions-item>
                <template #label
                  ><span class="flex items-center gap-1.5"><user :size="14" /> Author</span></template
                >
                {{ data.creator?.name }}
              </a-descriptions-item>
            </a-descriptions>
          </base-card>
          <base-card title="Assignees">
            <div class="flex flex-col gap-3">
              <div v-for="user in data.assignees" :key="user.id" class="flex items-center gap-3">
                <user-avatar :user="user" :size="32" :tooltip="false" />
                <div>
                  <p class="m-0 text-sm font-medium text-ink">{{ user.name }}</p>
                  <p class="m-0 text-xs text-muted">{{ user.position }}</p>
                </div>
              </div>
            </div>
          </base-card>
          <base-card v-if="data.canEdit" title="Status">
            <a-radio-group :value="data.status" button-style="solid" class="flex" @change="(e) => changeStatus(e.target.value)">
              <a-radio-button
                v-for="status in workspace.options.statuses"
                :key="status.value"
                :value="status.value"
                class="flex-1 whitespace-nowrap px-2 text-center"
              >
                {{ status.label }}
              </a-radio-button>
            </a-radio-group>
          </base-card>
        </div>
      </div>
    </template>
  </async-state>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
