<script setup>
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { Search } from 'lucide-vue-next'
import { usersApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
const { data, loading, error, run } = useRequest(usersApi.list, { initialData: [] })
const search = ref('')
const updating = ref(null)

onMounted(() => run().catch(() => {}))

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return term ? data.value.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(term)) : data.value
})

const admins = computed(() => data.value.filter((u) => u.role === 'ADMIN').length)

const columns = [
  { key: 'user', title: 'User' },
  { key: 'teams', title: 'Teams' },
  { key: 'tasks', title: 'Tasks', align: 'center' },
  { key: 'completion', title: 'Completion', width: 200 },
  { key: 'role', title: 'Role', width: 150 },
]

async function changeRole(user, role) {
  updating.value = user.id
  try {
    await usersApi.updateRole(user.id, role)
    message.success(`${user.name} is now ${role === 'ADMIN' ? 'an admin' : 'a member'}`)
    await run()
  } catch (e) {
    message.error(e.message)
  } finally {
    updating.value = null
  }
}
</script>

<template>
  <page-header title="Users" :subtitle="`${data.length} people · ${admins} admins`">
    <template #actions>
      <a-input v-model:value="search" placeholder="Search people" allow-clear :style="{ width: '240px' }">
        <template #prefix><search :size="15" class="text-muted" /></template>
      </a-input>
    </template>
  </page-header>

  <base-card flush>
    <async-state :loading="loading" :error="error" :ready="data.length > 0" @retry="run">
      <a-table :columns="columns" :data-source="rows" row-key="id" :pagination="false">
        <template #bodyCell="{ column, record }">
          <div v-if="column.key === 'user'" class="flex items-center gap-3">
            <user-avatar :user="record" :size="34" :tooltip="false" />
            <div>
              <p class="m-0 font-medium text-ink">{{ record.name }}</p>
              <p class="m-0 text-xs text-muted">{{ record.email }} · {{ record.position ?? 'No position' }}</p>
            </div>
          </div>
          <div v-else-if="column.key === 'teams'" class="flex flex-wrap gap-1">
            <a-tag v-for="team in record.teams" :key="team.id" class="m-0">{{ team.name }}</a-tag>
          </div>
          <span v-else-if="column.key === 'tasks'" class="text-muted">
            {{ record.stats.done }} / {{ record.stats.total }}
            <span v-if="record.stats.overdue" class="text-[#F04438]"> · {{ record.stats.overdue }} overdue</span>
          </span>
          <a-progress v-else-if="column.key === 'completion'" :percent="record.stats.completion" size="small" stroke-color="#593BF2" class="m-0" />
          <a-select
            v-else-if="column.key === 'role'"
            :value="record.role"
            :disabled="record.id === auth.user?.id"
            :loading="updating === record.id"
            :options="[
              { value: 'ADMIN', label: 'Admin' },
              { value: 'MEMBER', label: 'Member' },
            ]"
            class="w-full"
            @change="(role) => changeRole(record, role)"
          />
        </template>
      </a-table>
    </async-state>
  </base-card>
</template>
