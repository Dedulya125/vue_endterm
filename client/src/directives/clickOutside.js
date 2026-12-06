export const clickOutside = {
  mounted(el, binding) {
    el.__clickOutside = (event) => {
      if (!el.contains(event.target)) binding.value(event)
    }
    document.addEventListener('mousedown', el.__clickOutside)
  },
  beforeUnmount(el) {
    document.removeEventListener('mousedown', el.__clickOutside)
    delete el.__clickOutside
  },
}
