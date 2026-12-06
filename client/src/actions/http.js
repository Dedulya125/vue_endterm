import axios from 'axios'

export const TOKEN_KEY = 'taskbito_token'

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      window.location.assign(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
    }
    const raw = error.response?.data?.message
    const message = Array.isArray(raw) ? raw[0] : raw || error.message || 'Something went wrong'
    return Promise.reject(Object.assign(new Error(message), { status }))
  },
)

export default http
