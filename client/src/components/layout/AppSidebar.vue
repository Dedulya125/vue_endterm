<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, Folder, LayoutGrid, ListTodo, Plus, Target, UserPlus, Users, UsersRound } from 'lucide-vue-next'
import LogoMark from '@/components/ui/LogoMark.vue'
import ProjectFormModal from './ProjectFormModal.vue'
import TeamFormModal from '@/components/teams/TeamFormModal.vue'
import { useShare } from '@/composables/useShare'
import { useAuthStore } from '@/store/auth'
import { useWorkspaceStore } from '@/store/workspace'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const workspace = useWorkspaceStore()
const teamModal = ref(false)
const projectModal = ref(false)
const share = useShare()
const inviteLink = `${window.location.origin}/register`

const links = computed(() => [
  { name: 'dashboard', label: 'Dashboard', icon: LayoutGrid, routes: ['dashboard'] },
  { name: 'my-tasks', label: 'My Tasks', icon: ListTodo, routes: ['my-tasks', 'my-tasks-list', 'my-tasks-board', 'task'] },
  { name: 'calendar', label: 'Calendar', icon: CalendarDays, routes: ['calendar', 'day'] },
  { name: 'goals', label: 'Goals', icon: Target, routes: ['goals'] },
  ...(auth.isAdmin ? [{ name: 'users', label: 'Users', icon: Users, routes: ['users'] }] : []),
])

const isOpen = (name, id) => route.name === name && Number(route.params.id) === id

const navLink = (active = false) => [
  'flex h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-3 text-sm transition-colors',
  active ? 'bg-primary-50 font-medium text-primary' : 'bg-transparent text-ink hover:bg-canvas hover:text-ink',
]
</script>

<template>
  <a-layout-sider :width="256" theme="light" class="sticky top-0 h-screen border-r border-line">
    <div class="flex h-full flex-col">
      <router-link to="/" class="flex items-center gap-2.5 px-5 pt-5 pb-4 text-ink">
        <logo-mark :size="30" />
        <span class="text-[17px] font-semibold">Taskbito</span>
      </router-link>

      <div class="flex-1 overflow-y-auto px-3 pb-4">
        <nav class="flex flex-col gap-1">
          <router-link v-for="link in links" :key="link.name" :to="{ name: link.name }" :class="navLink(link.routes.includes(route.name))">
            <component :is="link.icon" :size="18" :stroke-width="1.8" />
            <span>{{ link.label }}</span>
          </router-link>
        </nav>

        <div class="mt-5 mb-1 flex items-center justify-between px-3">
          <span class="text-xs font-medium tracking-wide text-muted">Projects</span>
          <a-tooltip v-if="auth.isAdmin" title="New project">
            <button class="grid size-6 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink" @click="projectModal = true">
              <plus :size="15" />
            </button>
          </a-tooltip>
        </div>
        <a-skeleton v-if="!workspace.loaded && workspace.loading" active :title="false" :paragraph="{ rows: 4 }" class="px-3" />
        <nav v-else class="flex flex-col">
          <router-link
            v-for="project in workspace.projects"
            :key="project.id"
            :to="{ name: 'project', params: { id: project.id } }"
            :class="navLink(isOpen('project', project.id))"
          >
            <folder :size="17" :stroke-width="1.8" />
            <span class="flex-1 truncate">{{ project.name }}</span>
            <span v-if="project.open" class="text-xs text-muted">{{ project.open }}</span>
          </router-link>
        </nav>

        <div class="mt-5 mb-1 flex items-center justify-between px-3">
          <span class="text-xs font-medium tracking-wide text-muted">Teams</span>
          <a-tooltip v-if="auth.isAdmin" title="New team">
            <button class="grid size-6 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink" @click="teamModal = true">
              <plus :size="15" />
            </button>
          </a-tooltip>
        </div>
        <nav class="flex flex-col">
          <router-link v-for="team in workspace.teams" :key="team.id" :to="{ name: 'team', params: { id: team.id } }" :class="navLink(isOpen('team', team.id))">
            <users-round :size="17" :stroke-width="1.8" />
            <span class="flex-1 truncate">{{ team.name }}</span>
            <span class="text-xs text-muted">{{ team.memberCount }}</span>
          </router-link>
        </nav>
      </div>

      <div class="border-t border-line px-3 py-3">
        <button :class="navLink()" @click="share(inviteLink)">
          <user-plus :size="17" :stroke-width="1.8" />
          <span>Invite Team</span>
        </button>
      </div>
    </div>
    <project-form-modal v-model:open="projectModal" />
    <team-form-modal v-model:open="teamModal" @saved="(team) => router.push({ name: 'team', params: { id: team.id } })" />
  </a-layout-sider>
</template>
