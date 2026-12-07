import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const PAGING_KEYS = ['page', 'pageSize', 'sort', 'order']

export function useQueryFilters(defaults) {
  const route = useRoute()
  const router = useRouter()
  const keys = Object.keys(defaults)

  function fromUrl(key) {
    const value = route.query[key]
    if (value === undefined) return defaults[key]
    return typeof defaults[key] === 'number' ? Number(value) : value
  }

  const filters = reactive({})
  for (const key of keys) filters[key] = fromUrl(key)

  const applied = ref({ ...filters })

  const activeCount = computed(() => keys.filter((key) => !PAGING_KEYS.includes(key) && applied.value[key] !== defaults[key]).length)

  function saveToUrl() {
    const query = { ...route.query }
    for (const key of keys) {
      if (filters[key] === defaults[key] || filters[key] === '') delete query[key]
      else query[key] = String(filters[key])
    }
    router.replace({ query })
  }

  function apply() {
    const filterChanged = keys.some((key) => !PAGING_KEYS.includes(key) && filters[key] !== applied.value[key])
    if (filterChanged && 'page' in filters) filters.page = 1

    const nothingChanged = keys.every((key) => filters[key] === applied.value[key])
    if (nothingChanged) return

    applied.value = { ...filters }
    saveToUrl()
  }

  let timer
  watch(filters, () => {
    clearTimeout(timer)
    const delay = filters.search !== applied.value.search ? 350 : 0
    timer = setTimeout(apply, delay)
  })

  function reset() {
    Object.assign(filters, defaults)
  }

  return { filters, applied, activeCount, reset }
}
