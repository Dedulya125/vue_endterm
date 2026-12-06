import { ref, shallowRef } from 'vue'

export function useRequest(fn, { immediate = false, initialData = null } = {}) {
  const data = shallowRef(initialData)
  const loading = ref(false)
  const error = ref(null)
  let lastCall = 0

  async function run(...args) {
    const call = ++lastCall
    loading.value = true
    error.value = null
    try {
      const result = await fn(...args)
      if (call === lastCall) data.value = result
      return result
    } catch (e) {
      if (call === lastCall) error.value = e
      throw e
    } finally {
      if (call === lastCall) loading.value = false
    }
  }

  if (immediate) run().catch(() => {})

  return { data, loading, error, run }
}
