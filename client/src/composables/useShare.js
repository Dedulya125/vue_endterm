import { message } from 'ant-design-vue'

export function useShare() {
  return async function share(url = window.location.href) {
    try {
      await navigator.clipboard.writeText(url)
      message.success('Link copied to clipboard')
    } catch {
      message.info(url)
    }
  }
}
