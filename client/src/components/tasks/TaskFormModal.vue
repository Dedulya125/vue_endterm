<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/store/auth'
import { useTasksStore } from '@/store/tasks'
import { useWorkspaceStore } from '@/store/workspace'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  task: { type: Object, default: null },
  defaults: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['saved'])

const tasks = useTasksStore()
const workspace = useWorkspaceStore()
const auth = useAuthStore()
const formRef = ref()
const saving = ref(false)
const today = () => new Date().toLocaleDateString('en-CA')

const empty = () => ({
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  date: today(),
  startTime: null,
  endTime: null,
  projectId: null,
  assigneeIds: auth.user ? [auth.user.id] : [],
})

const form = reactive(empty())
const isEdit = computed(() => !!props.task)

watch(open, (value) => {
  if (!value) return
  workspace.load()
  const source = props.task
  Object.assign(
    form,
    empty(),
    source
      ? {
          title: source.title,
          description: source.description ?? '',
          status: source.status,
          priority: source.priority,
          date: source.date,
          startTime: source.startTime,
          endTime: source.endTime,
          projectId: source.project?.id ?? null,
          assigneeIds: source.assignees.map((user) => user.id),
        }
      : props.defaults,
  )
  formRef.value?.clearValidate()
})

const rules = {
  title: [
    { required: true, message: 'Give the task a title' },
    { min: 3, max: 120, message: 'Title must be 3-120 characters' },
  ],
  date: [{ required: true, message: 'Pick a date' }],
  description: [{ max: 1000, message: 'Keep the description under 1000 characters' }],
  endTime: [
    {
      validator: (_, value) => {
        if (value && !form.startTime) return Promise.reject('Set a start time first')
        if (value && form.startTime && value <= form.startTime) return Promise.reject('End must be after start')
        return Promise.resolve()
      },
    },
  ],
  assigneeIds: [{ type: 'array', max: 10, message: 'Up to 10 assignees' }],
}

async function submit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    const task = await tasks.save(props.task?.id, { ...form, description: form.description || null })
    open.value = false
    emit('saved', task)
  } catch (error) {
    message.error(error.message)
  } finally {
    saving.value = false
  }
}

function userFilter(input, option) {
  return option.label.toLowerCase().includes(input.toLowerCase())
}
</script>

<template>
  <a-modal
    v-model:open="open"
    :title="isEdit ? 'Edit task' : 'New task'"
    :ok-text="isEdit ? 'Save changes' : 'Create task'"
    :confirm-loading="saving"
    :width="620"
    destroy-on-close
    @ok="submit"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" class="pt-2">
      <a-form-item label="Title" name="title">
        <a-input v-model:value="form.title" v-focus:delay placeholder="What needs to be done?" :maxlength="120" show-count />
      </a-form-item>
      <a-form-item label="Description" name="description">
        <a-textarea v-model:value="form.description" placeholder="Add details" :auto-size="{ minRows: 2, maxRows: 5 }" />
      </a-form-item>
      <div class="grid grid-cols-3 gap-x-4">
        <a-form-item label="Date" name="date">
          <a-date-picker v-model:value="form.date" value-format="YYYY-MM-DD" format="D MMM YYYY" class="w-full" :allow-clear="false" />
        </a-form-item>
        <a-form-item label="Start" name="startTime">
          <a-time-picker v-model:value="form.startTime" value-format="HH:mm" format="HH:mm" :minute-step="15" class="w-full" placeholder="Any time" />
        </a-form-item>
        <a-form-item label="End" name="endTime" :dependencies="['startTime']">
          <a-time-picker v-model:value="form.endTime" value-format="HH:mm" format="HH:mm" :minute-step="15" class="w-full" placeholder="--:--" />
        </a-form-item>
      </div>
      <div class="grid grid-cols-3 gap-x-4">
        <a-form-item label="Status" name="status">
          <a-select v-model:value="form.status" :options="workspace.options.statuses" />
        </a-form-item>
        <a-form-item label="Priority" name="priority">
          <a-select v-model:value="form.priority" :options="workspace.options.priorities" />
        </a-form-item>
        <a-form-item label="Project" name="projectId">
          <a-select v-model:value="form.projectId" :options="workspace.options.projects" allow-clear placeholder="No project" />
        </a-form-item>
      </div>
      <a-form-item label="Assignees" name="assigneeIds" extra="Leave empty to assign it to yourself">
        <a-select
          v-model:value="form.assigneeIds"
          mode="multiple"
          :options="workspace.options.users"
          :filter-option="userFilter"
          placeholder="Choose people"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
