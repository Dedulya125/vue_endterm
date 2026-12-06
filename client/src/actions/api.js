import http from './http'

const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''))

export const authApi = {
  login: (payload) => http.post('/auth/login', payload),
  register: (payload) => http.post('/auth/register', payload),
  me: () => http.get('/auth/me'),
  updateProfile: (payload) => http.patch('/auth/me', payload),
  changePassword: (payload) => http.patch('/auth/password', payload),
}

export const tasksApi = {
  list: (params) => http.get('/tasks', { params: clean(params) }),
  board: (params) => http.get('/tasks/board', { params: clean(params) }),
  get: (id) => http.get(`/tasks/${id}`),
  create: (payload) => http.post('/tasks', payload),
  update: (id, payload) => http.patch(`/tasks/${id}`, payload),
  remove: (id) => http.delete(`/tasks/${id}`),
}

export const calendarApi = {
  week: (params) => http.get('/calendar/week', { params: clean(params) }),
  month: (params) => http.get('/calendar/month', { params: clean(params) }),
  day: (date, params) => http.get(`/calendar/day/${date}`, { params: clean(params) }),
}

export const goalsApi = {
  overview: (year) => http.get('/goals', { params: clean({ year }) }),
  create: (payload) => http.post('/goals', payload),
  update: (id, payload) => http.patch(`/goals/${id}`, payload),
  remove: (id) => http.delete(`/goals/${id}`),
}

export const statsApi = {
  dashboard: () => http.get('/dashboard'),
  overview: () => http.get('/my-tasks/overview'),
}

export const projectsApi = {
  navigation: () => http.get('/navigation'),
  options: () => http.get('/options'),
  get: (id) => http.get(`/projects/${id}`),
  create: (payload) => http.post('/projects', payload),
  update: (id, payload) => http.patch(`/projects/${id}`, payload),
  remove: (id) => http.delete(`/projects/${id}`),
  getTeam: (id) => http.get(`/teams/${id}`),
  createTeam: (payload) => http.post('/teams', payload),
  updateTeam: (id, payload) => http.patch(`/teams/${id}`, payload),
  removeTeam: (id) => http.delete(`/teams/${id}`),
}

export const usersApi = {
  list: () => http.get('/users'),
  updateRole: (id, role) => http.patch(`/users/${id}/role`, { role }),
}
