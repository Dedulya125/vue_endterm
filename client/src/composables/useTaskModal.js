import { reactive } from 'vue'

export function useTaskModal() {
  const modal = reactive({ open: false, task: null, defaults: {} })

  modal.create = (defaults = {}) => Object.assign(modal, { open: true, task: null, defaults })
  modal.edit = (task) => Object.assign(modal, { open: true, task, defaults: {} })

  return modal
}
