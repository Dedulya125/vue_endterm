<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { Pencil, Trash2, Users } from 'lucide-vue-next'
import { projectsApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import TeamFormModal from '@/components/teams/TeamFormModal.vue'
import { useWorkspaceStore } from '@/store/workspace'

const props = defineProps({ id: { type: Number, required: true } })
const router = useRouter()
const workspace = useWorkspaceStore()
const { data, loading, error, run } = useRequest(projectsApi.getTeam)
const editing = ref(false)

const load = () => run(props.id).catch(() => {})
watch(() => props.id, load, { immediate: true })

const columns = [
  { key: 'member', title: 'Member' },
  { key: 'role', title: 'Role', width: 110 },
  { key: 'open', title: 'Open', dataIndex: 'open', width: 90, align: 'right' },
  { key: 'overdue', title: 'Overdue', dataIndex: 'overdue', width: 100, align: 'right' },
  { key: 'done', title: 'Done this month', dataIndex: 'doneThisMonth', width: 150, align: 'right' },
]

function remove() {
  Modal.confirm({
    title: 'Delete this team?',
    content: `“${data.value.name}” will be removed. Its projects stay, but without a team.`,
    okText: 'Delete',
    okType: 'danger',
    onOk: async () => {
      try {
        await workspace.removeTeam(data.value.id)
        message.success('Team deleted')
        router.replace({ name: 'dashboard' })
      } catch (e) {
        message.error(e.message)
      }
    },
  })
}
</script>

<template>
  <async-state :loading="loading" :error="error" :ready="!!data" :rows="10" @retry="load">
    <template v-if="data">
      <page-header :title="data.name">
        <template #actions>
          <template v-if="data.canManage">
            <a-button class="flex items-center gap-1.5" @click="editing = true"><pencil :size="15" /> Edit team</a-button>
            <a-button danger class="flex items-center gap-1.5" @click="remove"><trash-2 :size="15" /> Delete</a-button>
          </template>
        </template>
      </page-header>

      <base-card title="Members" :icon="Users" flush>
        <a-table
          :columns="columns"
          :data-source="data.members"
          :pagination="false"
          row-key="id"
          size="middle"
          class="[&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_th]:bg-[#fafafc] [&_th]:text-[13px] [&_th]:font-medium [&_th]:text-muted [&_th:first-child]:pl-5 [&_th:last-child]:pr-5"
        >
          <template #bodyCell="{ column, record }">
            <div v-if="column.key === 'member'" class="flex items-center gap-3">
              <user-avatar :user="record" :size="32" :tooltip="false" />
              <div class="min-w-0">
                <p class="m-0 truncate font-medium text-ink">{{ record.name }}</p>
                <p class="m-0 truncate text-xs text-muted">{{ record.position ?? record.email }}</p>
              </div>
            </div>
            <a-tag v-else-if="column.key === 'role'" :color="record.role === 'ADMIN' ? 'purple' : 'default'" class="m-0">{{ record.roleLabel }}</a-tag>
            <span v-else-if="column.key === 'overdue'" :class="record.overdue ? 'font-medium text-[#F04438]' : 'text-muted'">{{ record.overdue }}</span>
          </template>
          <template #emptyText>
            <a-empty description="No members yet">
              <a-button v-if="data.canManage" type="primary" @click="editing = true">Add members</a-button>
            </a-empty>
          </template>
        </a-table>
      </base-card>

      <team-form-modal v-model:open="editing" :team="data" @saved="load" />
    </template>
  </async-state>
</template>
