<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChartPie, ChevronLeft, ChevronRight, Plus, Target, Trophy } from 'lucide-vue-next'
import { goalsApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import GoalCard from '@/components/goals/GoalCard.vue'
import GoalFormModal from '@/components/goals/GoalFormModal.vue'
import PageHeader from '@/components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const { data, loading, error, run } = useRequest(goalsApi.overview)
const modal = ref(false)
const editing = ref(null)
const defaults = ref({})

const year = computed(() => Number(route.params.year) || new Date().getFullYear())
const load = () => run(year.value).catch(() => {})
watch(year, load, { immediate: true })

function create(extra = {}) {
  editing.value = null
  defaults.value = { year: year.value, ...extra }
  modal.value = true
}

function edit(goal) {
  editing.value = goal
  modal.value = true
}

const go = (value) => router.push({ name: 'goals', params: { year: value } })
</script>

<template>
  <page-header title="Goals">
    <template #actions>
      <a-button-group>
        <a-button aria-label="Previous year" @click="go(year - 1)"><chevron-left :size="16" class="mx-auto" /></a-button>
        <a-button class="min-w-[72px] font-semibold">{{ year }}</a-button>
        <a-button aria-label="Next year" @click="go(year + 1)"><chevron-right :size="16" class="mx-auto" /></a-button>
      </a-button-group>
      <a-button type="primary" class="flex items-center gap-1.5" @click="create()"><plus :size="16" /> New goal</a-button>
    </template>
  </page-header>

  <async-state :loading="loading" :error="error" :ready="!!data" :rows="10" @retry="load">
    <div v-if="data" class="flex flex-col gap-5">
      <div class="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <base-card :title="`Goals for ${data.year}`" :icon="Trophy">
          <template #extra>
            <a-button size="small" class="flex items-center gap-1" @click="create({ period: 'YEAR' })"><plus :size="14" /> Add</a-button>
          </template>
          <div v-if="data.yearGoals.length" class="flex flex-col gap-4">
            <goal-card v-for="goal in data.yearGoals" :key="goal.id" :goal="goal" large @edit="edit" @changed="load" />
          </div>
          <a-empty v-else description="No goals for this year yet">
            <a-button type="primary" @click="create({ period: 'YEAR' })">Add a yearly goal</a-button>
          </a-empty>
        </base-card>

        <base-card :title="`Progress in ${data.year}`" :icon="ChartPie">
          <div class="flex items-center gap-6">
            <a-progress type="circle" :percent="data.summary.progress" :size="110" stroke-color="#593BF2" />
            <div class="flex flex-col gap-2 text-sm">
              <span class="text-ink"
                ><b>{{ data.summary.done }}</b> of {{ data.summary.total }} goals done</span
              >
              <span class="flex items-center gap-2 text-muted"><span class="size-2 rounded-full bg-[#593BF2]" /> {{ data.summary.active }} in progress</span>
              <span class="flex items-center gap-2 text-muted"><span class="size-2 rounded-full bg-[#F04438]" /> {{ data.summary.missed }} missed</span>
            </div>
          </div>
        </base-card>
      </div>

      <base-card title="Monthly goals" :icon="Target">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <div
            v-for="month in data.months"
            :key="month.month"
            class="flex flex-col gap-3 rounded-xl border p-4"
            :class="month.isCurrent ? 'border-primary bg-primary-50/40' : 'border-line'"
          >
            <div class="flex items-center justify-between">
              <router-link
                :to="{ name: 'calendar', query: { view: 'month', month: `${data.year}-${String(month.month).padStart(2, '0')}` } }"
                class="font-semibold text-ink hover:text-primary"
              >
                {{ month.label }}
              </router-link>
              <span v-if="month.summary.total" class="text-xs text-muted">{{ month.summary.done }} of {{ month.summary.total }} done</span>
            </div>
            <goal-card v-for="goal in month.goals" :key="goal.id" :goal="goal" @edit="edit" @changed="load" />
            <button
              class="mt-auto flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-transparent text-sm text-muted hover:border-primary hover:text-primary"
              :class="month.goals.length ? 'py-1.5' : 'py-5'"
              @click="create({ period: 'MONTH', month: month.month })"
            >
              <plus :size="15" /> Add goal
            </button>
          </div>
        </div>
      </base-card>
    </div>
  </async-state>

  <goal-form-modal v-model:open="modal" :goal="editing" :defaults="defaults" @saved="load" />
</template>
