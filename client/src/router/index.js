import { createRouter, createWebHistory } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/store/auth'

const today = () => new Date().toLocaleDateString('en-CA')

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true, layout: 'auth', title: 'Sign in' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guest: true, layout: 'auth', title: 'Create account' },
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/my-tasks',
    component: () => import('@/views/my-tasks/MyTasksView.vue'),
    children: [
      { path: '', name: 'my-tasks', component: () => import('@/views/my-tasks/OverviewTab.vue'), meta: { title: 'My Tasks', tab: 'overview' } },
      { path: 'list', name: 'my-tasks-list', component: () => import('@/views/my-tasks/ListTab.vue'), meta: { title: 'Task list', tab: 'list' } },
      { path: 'board', name: 'my-tasks-board', component: () => import('@/views/my-tasks/BoardTab.vue'), meta: { title: 'Board', tab: 'board' } },
      {
        path: 'calendar/:date?',
        name: 'calendar',
        component: () => import('@/views/my-tasks/CalendarTab.vue'),
        meta: { title: 'Calendar', tab: 'calendar' },
        beforeEnter: (to) => {
          if (to.params.date && !/^\d{4}-\d{2}-\d{2}$/.test(to.params.date)) return { name: 'calendar' }
        },
      },
    ],
  },
  {
    path: '/day/:date',
    name: 'day',
    component: () => import('@/views/DayView.vue'),
    meta: { title: 'Day' },
    beforeEnter: (to) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(to.params.date)) return { name: 'day', params: { date: today() } }
    },
  },
  {
    path: '/tasks/:id(\\d+)',
    name: 'task',
    component: () => import('@/views/TaskView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { title: 'Task' },
  },
  {
    path: '/goals/:year(\\d{4})?',
    name: 'goals',
    component: () => import('@/views/GoalsView.vue'),
    meta: { title: 'Goals' },
  },
  {
    path: '/projects/:id(\\d+)',
    name: 'project',
    component: () => import('@/views/ProjectView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { title: 'Project' },
  },
  {
    path: '/teams/:id(\\d+)',
    name: 'team',
    component: () => import('@/views/TeamView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { title: 'Team' },
  },
  {
    path: '/admin/users',
    name: 'users',
    component: () => import('@/views/UsersView.vue'),
    meta: { title: 'Users', roles: ['ADMIN'] },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: 'Settings' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Not found', public: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? undefined : { top: 0 }),
})

router.beforeEach(async (to, from) => {
  const auth = useAuthStore()
  if (to.meta.public) return true
  if (to.meta.guest) return auth.isAuth ? { name: 'dashboard' } : true
  if (!auth.isAuth) return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} }
  try {
    await auth.ensureUser()
  } catch {
    message.error('Server is not responding, please try again in a moment')
    return from.name ? false : true
  }
  if (!auth.isAuth) return { name: 'login' }
  if (!auth.hasRole(to.meta.roles)) {
    message.warning('This section is available to admins only')
    return { name: 'dashboard' }
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Taskbito` : 'Taskbito'
})

export default router
