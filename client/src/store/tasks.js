import { defineStore } from 'pinia'
import { message } from 'ant-design-vue'
import { tasksApi } from '@/actions/api'
import { useWorkspaceStore } from './workspace'

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    revision: 0,
  }),
  actions: {
    touch() {
      this.revision++
      useWorkspaceStore().load(true)
    },
    async save(id, payload) {
      const task = id ? await tasksApi.update(id, payload) : await tasksApi.create(payload)
      message.success(id ? 'Task updated' : 'Task created')
      this.touch()
      return task
    },
    async setStatus(task, status) {
      const updated = await tasksApi.update(task.id, { status })
      message.success(`Moved to ${updated.statusLabel}`)
      this.touch()
      return updated
    },
    async remove(task) {
      await tasksApi.remove(task.id)
      message.success('Task deleted')
      this.touch()
    },
  },
})
