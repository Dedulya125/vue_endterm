import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function useQueryFilters(defaults) {
  const route = useRoute()
  const router = useRouter()

  function fromUrl(key) {
    const raw = route.query[key]
    if (raw === undefined) return defaults[key]
    return typeof defaults[key] === 'number' ? Number(raw) : raw
  }

  const filters = reactive(Object.fromEntries(Object.keys(defaults).map((key) => [key, fromUrl(key)])))
  const applied = ref({ ...filters })
  let timer

  const activeCount = computed(
    () => Object.keys(defaults).filter((key) => !['page', 'sort', 'order'].includes(key) && applied.value[key] !== defaults[key]).length,
  )

  function apply() {
    applied.value = { ...filters }
    const query = { ...route.query }
    for (const key of Object.keys(defaults)) {
      if (filters[key] === defaults[key] || filters[key] === '') delete query[key]
      else query[key] = String(filters[key])
    }
    router.replace({ query })
  }

  watch(
    () => ({ ...filters }),
    (next, prev) => {
      clearTimeout(timer)
      if ('page' in next && next.page === prev.page && next.page !== 1) {
        filters.page = 1
        return
      }
      if (next.search !== prev.search) timer = setTimeout(apply, 350)
      else apply()
    },
  )

  function reset() {
    Object.assign(filters, defaults)
  }

  return { filters, applied, activeCount, reset }
}
