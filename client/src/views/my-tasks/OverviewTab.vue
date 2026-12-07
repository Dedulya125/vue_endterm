<script setup>
import { onActivated, onMounted, ref, watch } from 'vue'
import { Activity, ChartLine, ChartPie, CircleCheck, CircleDot } from 'lucide-vue-next'
import { statsApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseChart from '@/components/charts/BaseChart.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useTasksStore } from '@/store/tasks'

const tasks = useTasksStore()
const { data, loading, error, run } = useRequest(statsApi.overview)
const seen = ref(-1)

function refresh() {
  seen.value = tasks.revision
  run().catch(() => {})
}

onMounted(refresh)
onActivated(() => {
  if (seen.value !== tasks.revision) refresh()
})
watch(() => tasks.revision, refresh)
</script>

<template>
  <async-state :loading="loading" :error="error" :ready="!!data" :rows="12" @retry="refresh">
    <div v-if="data" class="flex flex-col gap-5">
      <div class="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <base-card title="Priority Breakdown" :icon="ChartLine">
          <base-chart type="line" :series="data.priorityBreakdown.series" :categories="data.priorityBreakdown.categories" :height="320" legend />
        </base-card>

        <base-card title="Status overview" :icon="CircleDot">
          <div class="flex flex-col gap-3">
            <router-link
              v-for="status in data.statusOverview"
              :key="status.key"
              :to="{ name: 'my-tasks-list', query: { status: status.key } }"
              class="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-ink hover:border-primary-200"
            >
              <span class="flex items-center gap-2.5">
                <span class="size-3.5 rounded" :style="{ backgroundColor: status.color }" />
                <span class="font-medium">{{ status.label }}:</span>
                <span class="text-sm text-muted">{{ status.caption }}</span>
              </span>
              <a-progress
                type="circle"
                :percent="status.percent"
                :size="52"
                :stroke-width="10"
                :stroke-color="status.color"
                :format="(value) => `${value}%`"
                class="[&_.ant-progress-text]:text-[11px] [&_.ant-progress-text]:font-semibold [&_.ant-progress-text]:text-ink"
              />
            </router-link>
          </div>
        </base-card>
      </div>

      <div class="grid gap-5 xl:grid-cols-3">
        <base-card title="Completed this week" :icon="CircleCheck">
          <p class="m-0 text-2xl font-semibold text-ink">{{ data.completedWeek.totalLabel }}</p>
          <p class="m-0 text-xs text-muted">Tasks finished in the last 7 days</p>
          <base-chart type="bar" :series="[{ name: 'Tasks', data: data.completedWeek.data }]" :categories="data.completedWeek.categories" :colors="['#593BF2']" :height="190" />
        </base-card>

        <base-card title="Task completed by assignee" :icon="ChartPie">
          <base-chart
            v-if="data.completionByAssignee.series.length"
            type="donut"
            :series="data.completionByAssignee.series"
            :labels="data.completionByAssignee.labels"
            :colors="data.completionByAssignee.colors"
            :height="220"
          >
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span class="text-2xl font-semibold text-ink">{{ data.completionByAssignee.percent }}%</span>
              <span class="max-w-[90px] text-xs text-muted">{{ data.completionByAssignee.caption }}</span>
            </div>
          </base-chart>
          <a-empty v-else description="No completed tasks this month" />
          <div class="mt-3 grid grid-cols-2 gap-2">
            <div v-for="item in data.completionByAssignee.items" :key="item.user.id" class="flex items-center gap-2 text-xs">
              <span class="size-2.5 rounded-sm" :style="{ backgroundColor: item.color }" />
              <span class="truncate text-ink">{{ item.user.name }}</span>
              <span class="ml-auto text-muted">{{ item.done }}</span>
            </div>
          </div>
        </base-card>

        <base-card title="Recent activity" :icon="Activity">
          <a-empty v-if="!data.recentActivity.length" description="No activity yet" />
          <a-timeline v-else class="mt-1 -mb-6">
            <a-timeline-item v-for="item in data.recentActivity" :key="item.id" color="#593BF2">
              <div class="flex items-start gap-2.5">
                <user-avatar :user="item.user" :size="24" />
                <div class="min-w-0">
                  <p class="m-0 text-[13px] text-ink">
                    <span class="font-medium">{{ item.user.name }}</span> {{ item.message }}
                  </p>
                  <p class="m-0 text-xs text-muted">
                    {{ item.timeAgo }}
                    <template v-if="item.task?.project"> · {{ item.task.project.name }}</template>
                  </p>
                </div>
              </div>
            </a-timeline-item>
          </a-timeline>
        </base-card>
      </div>
    </div>
  </async-state>
</template>
