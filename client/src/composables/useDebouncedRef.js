import { customRef, onScopeDispose } from 'vue'

export function useDebouncedRef(initial, delay = 350) {
  let timer
  let value = initial
  onScopeDispose(() => clearTimeout(timer))
  return customRef((track, trigger) => ({
    get() {
      track()
      return value
    },
    set(next) {
      clearTimeout(timer)
      timer = setTimeout(() => {
        value = next
        trigger()
      }, delay)
    },
  }))
}
