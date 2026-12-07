import { ref, shallowRef } from 'vue'

export function useRequest(fn, { initialData = null } = {}) {
  const data = shallowRef(initialData)
  const loading = ref(false)
  const error = ref(null)

  async function run(...args) {
    loading.value = true
    error.value = null
    try {
      data.value = await fn(...args)
      return data.value
    } catch (e) {
      error.value = e
      throw e
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, run }
}
