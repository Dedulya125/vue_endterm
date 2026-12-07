<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-vue-next'
import { calendarApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import { useQueryFilters } from '@/composables/useQueryFilters'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import TaskTable from '@/components/tasks/TaskTable.vue'
import { useTasksStore } from '@/store/tasks'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import { useTaskModal } from '@/composables/useTaskModal'

const route = useRoute()
const router = useRouter()
const tasks = useTasksStore()
const taskModal = useTaskModal()
const { data, loading, error, run } = useRequest((date, params) => calendarApi.day(date, params))
const { filters, applied, activeCount, reset } = useQueryFilters({ search: '', status: '', priority: '', projectId: 0 })

const date = computed(() => route.params.date)
const load = () => run(date.value, applied.value).catch(() => {})

watch([date, applied], load, { immediate: true })
watch(() => tasks.revision, load)

const go = (value) => router.push({ name: 'day', params: { date: value }, query: route.query })
</script>

<template>
  <page-header
    :title="data?.label ?? 'Day'"
    :subtitle="data?.relative ? `${data.relative} · ${data.summary.total} tasks planned` : data ? `${data.summary.total} tasks planned` : ''"
  >
    <template #before>
      <router-link
        :to="{ name: 'calendar', params: { date: data?.week ?? date } }"
        class="mb-2 inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary"
      >
        <arrow-left :size="15" /> Back to week
      </router-link>
    </template>
    <template #actions>
      <a-button-group>
        <a-button aria-label="Previous day" :disabled="!data" @click="go(data.prev)"><chevron-left :size="16" class="mx-auto" /></a-button>
        <a-button @click="go(new Date().toLocaleDateString('en-CA'))">Today</a-button>
        <a-button aria-label="Next day" :disabled="!data" @click="go(data.next)"><chevron-right :size="16" class="mx-auto" /></a-button>
      </a-button-group>
      <a-date-picker :value="date" value-format="YYYY-MM-DD" format="D MMM YYYY" :allow-clear="false" @change="(value) => value && go(value)" />
      <a-button type="primary" class="flex items-center gap-1.5" @click="taskModal.create({ date })"><plus :size="16" /> Add task</a-button>
    </template>
  </page-header>

  <async-state :loading="loading" :error="error" :ready="!!data" :rows="8" @retry="load">
    <div v-if="data" class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <base-card flush>
        <template #header>
          <task-filters v-model="filters" :fields="['search', 'status', 'priority', 'project']" :active-count="activeCount" @reset="reset" />
        </template>
        <div class="pt-4">
          <task-table :tasks="data.tasks" :loading="loading" :hide="['date']" :scroll-x="640" />
          <div v-if="!data.tasks.length && !loading" class="pb-6 text-center">
            <a-button v-if="!data.filtered" type="dashed" @click="taskModal.create({ date })">Plan the first task for this day</a-button>
          </div>
        </div>
      </base-card>

      <div class="flex flex-col gap-5">
        <base-card title="Day progress">
          <div class="flex items-center gap-4">
            <a-progress type="circle" :percent="data.summary.progress" :size="92" stroke-color="#593BF2" />
            <div class="flex flex-col gap-1 text-sm">
              <span class="text-ink"
                ><b>{{ data.summary.done }}</b> of {{ data.summary.total }} done</span
              >
              <span class="flex items-center gap-1 text-muted"><clock :size="14" /> {{ data.summary.scheduledLabel }} scheduled</span>
              <span v-if="data.summary.overdue" class="text-[#F04438]">{{ data.summary.overdue }} overdue</span>
            </div>
          </div>
        </base-card>
        <base-card title="By status">
          <div class="flex flex-col gap-3">
            <div v-for="item in data.summary.byStatus" :key="item.key">
              <div class="mb-1 flex justify-between text-sm">
                <button class="border-0 bg-transparent p-0 text-ink hover:text-primary" @click="filters.status = filters.status === item.key ? '' : item.key">
                  {{ item.label }}
                </button>
                <span class="text-muted">{{ item.count }}</span>
              </div>
              <a-progress
                :percent="data.summary.total ? Math.round((item.count / data.summary.total) * 100) : 0"
                :show-info="false"
                :stroke-color="item.color"
                size="small"
                class="m-0"
              />
            </div>
          </div>
        </base-card>
        <base-card title="By priority">
          <div class="flex gap-2">
            <button
              v-for="item in data.summary.byPriority"
              :key="item.key"
              class="flex flex-1 flex-col items-center rounded-xl border px-2 py-3"
              :class="filters.priority === item.key ? 'border-primary bg-primary-50' : 'border-line bg-white'"
              @click="filters.priority = filters.priority === item.key ? '' : item.key"
            >
              <span class="text-xl font-semibold" :style="{ color: item.color }">{{ item.count }}</span>
              <span class="text-xs text-muted">{{ item.label }}</span>
            </button>
          </div>
        </base-card>
      </div>
    </div>
  </async-state>
  <task-form-modal v-model:open="taskModal.open" :task="taskModal.task" :defaults="taskModal.defaults" />
</template>
