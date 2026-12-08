<script setup>
defineProps({
  title: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
  flush: { type: Boolean, default: false },
})
</script>

<template>
  <section class="flex flex-col rounded-card border border-line bg-white">
    <header v-if="title || $slots.header" class="flex items-center justify-between gap-3 px-5 pt-4">
      <slot name="header">
        <div class="flex min-w-0 items-center gap-2.5">
          <span v-if="icon" class="grid size-8 shrink-0 place-items-center rounded-lg border border-line text-muted">
            <component :is="icon" :size="16" :stroke-width="1.8" />
          </span>
          <h3 class="m-0 truncate text-[15px] font-semibold text-ink">{{ title }}</h3>
        </div>
      </slot>
      <div v-if="$slots.extra" class="flex shrink-0 items-center gap-2">
        <slot name="extra" />
      </div>
    </header>
    <div class="flex-1" :class="{ 'p-5': !flush }">
      <slot />
    </div>
  </section>
</template>
