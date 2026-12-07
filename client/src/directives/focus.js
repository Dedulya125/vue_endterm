export const focus = {
  mounted(el, binding) {
    const input = el.matches('input, textarea') ? el : el.querySelector('input, textarea')
    setTimeout(() => input?.focus(), binding.arg === 'delay' ? 250 : 0)
  },
}
