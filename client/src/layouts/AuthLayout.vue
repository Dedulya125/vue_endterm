<script setup>
import { CalendarDays, Target, UsersRound } from 'lucide-vue-next'
import LogoMark from '@/components/ui/LogoMark.vue'

const features = [
  { icon: CalendarDays, title: 'Weekly calendar', text: 'Plan every day of the week and jump between weeks.' },
  { icon: Target, title: 'Monthly and yearly goals', text: 'Set a target and watch progress update automatically.' },
  { icon: UsersRound, title: 'Teams', text: 'Group people into teams and see their open and overdue tasks.' },
]
</script>

<template>
  <div class="grid min-h-screen bg-white lg:grid-cols-[1fr_1.05fr]">
    <div class="flex flex-col px-8 py-8 sm:px-14">
      <div class="flex items-center gap-2.5">
        <logo-mark :size="34" />
        <span class="text-lg font-semibold text-ink">Taskbito</span>
      </div>
      <div class="flex flex-1 items-center">
        <div class="mx-auto w-full max-w-[400px] py-10">
          <slot />
        </div>
      </div>
      <p class="m-0 text-xs text-muted">© {{ new Date().getFullYear() }} Taskbito</p>
    </div>
    <div class="relative hidden overflow-hidden bg-[#1D1B28] lg:flex lg:flex-col lg:justify-center lg:px-16">
      <div class="absolute -top-32 -right-32 size-[420px] rounded-full bg-primary opacity-40 blur-[120px]" />
      <div class="absolute -bottom-40 -left-20 size-[360px] rounded-full bg-[#7B3FF2] opacity-30 blur-[120px]" />
      <div class="relative max-w-[460px]">
        <logo-mark :size="64" />
        <h2 class="mt-8 mb-3 text-[34px] leading-tight font-semibold text-white">
          Plan, track and analyze your work in one place
        </h2>
        <p class="m-0 text-base text-white/60">A calm task dashboard for teams who like to see the whole week at once.</p>
        <ul class="mt-10 space-y-5 p-0">
          <li v-for="feature in features" :key="feature.title" class="flex list-none gap-4">
            <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
              <component :is="feature.icon" :size="18" />
            </span>
            <div>
              <p class="m-0 font-medium text-white">{{ feature.title }}</p>
              <p class="m-0 text-sm text-white/55">{{ feature.text }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
