import { defineStore } from 'pinia'
import { projectsApi } from '@/actions/api'

export const useWorkspaceStore = defineStore('workspace', {
  state: () => ({
    projects: [],
    teams: [],
    options: { projects: [], users: [], statuses: [], priorities: [] },
    loaded: false,
    loading: false,
    error: null,
  }),
  getters: {
    projectById: (state) => (id) => state.projects.find((project) => project.id === Number(id)),
  },
  actions: {
    async load(force = false) {
      if (this.loaded && !force) return
      this.loading = true
      this.error = null
      try {
        const [navigation, options] = await Promise.all([projectsApi.navigation(), projectsApi.options()])
        this.projects = navigation.projects
        this.teams = navigation.teams
        this.options = options
        this.loaded = true
      } catch (error) {
        this.error = error
      } finally {
        this.loading = false
      }
    },
    async saveProject(id, payload) {
      const project = id ? await projectsApi.update(id, payload) : await projectsApi.create(payload)
      await this.load(true)
      return project
    },
    async removeProject(id) {
      await projectsApi.remove(id)
      await this.load(true)
    },
    async saveTeam(id, payload) {
      const team = id ? await projectsApi.updateTeam(id, payload) : await projectsApi.createTeam(payload)
      await this.load(true)
      return team
    },
    async removeTeam(id) {
      await projectsApi.removeTeam(id)
      await this.load(true)
    },
    reset() {
      this.$reset()
    },
  },
})
