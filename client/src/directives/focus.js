function focusInside(el) {
  const target = el.matches('input, textarea') ? el : el.querySelector('input, textarea')
  target?.focus()
}

export const focus = {
  mounted(el, binding) {
    if (binding.value === false) return
    setTimeout(() => focusInside(el), binding.arg === 'delay' ? 250 : 0)
  },
  updated(el, binding) {
    if (binding.value && !binding.oldValue) setTimeout(() => focusInside(el), 250)
  },
}
