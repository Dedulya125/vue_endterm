import { defineStore } from 'pinia'
import { authApi } from '@/actions/api'
import { TOKEN_KEY } from '@/actions/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY),
    user: null,
    loading: false,
  }),
  getters: {
    isAuth: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'ADMIN',
    firstName: (state) => state.user?.name.split(' ')[0] ?? '',
  },
  actions: {
    setSession({ token, user }) {
      this.token = token
      this.user = user
      localStorage.setItem(TOKEN_KEY, token)
    },
    async login(payload) {
      this.loading = true
      try {
        this.setSession(await authApi.login(payload))
      } finally {
        this.loading = false
      }
    },
    async register(payload) {
      this.loading = true
      try {
        this.setSession(await authApi.register(payload))
      } finally {
        this.loading = false
      }
    },
    async ensureUser() {
      if (!this.token || this.user) return this.user
      try {
        this.user = await authApi.me()
      } catch (error) {
        if (error.status === 401 || error.status === 404) this.logout()
        else throw error
      }
      return this.user
    },
    async updateProfile(payload) {
      this.user = await authApi.updateProfile(payload)
      return this.user
    },
    hasRole(roles) {
      return !roles?.length || roles.includes(this.user?.role)
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
    },
  },
})
