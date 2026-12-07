<script setup>
import { computed, defineAsyncComponent, onActivated, onDeactivated, ref } from 'vue'

const ApexChart = defineAsyncComponent({
  loader: () => import('vue3-apexcharts'),
  delay: 0,
})

const props = defineProps({
  type: { type: String, required: true },
  series: { type: Array, required: true },
  categories: { type: Array, default: () => [] },
  labels: { type: Array, default: () => [] },
  colors: { type: Array, default: () => [] },
  height: { type: [Number, String], default: 260 },
  legend: { type: Boolean, default: false },
})

const renderKey = ref(0)
let hidden = false

onDeactivated(() => {
  hidden = true
})
onActivated(() => {
  if (hidden) renderKey.value++
  hidden = false
})

const font = '"Geist Variable", ui-sans-serif, system-ui, sans-serif'
const muted = '#8E8B99'

const options = computed(() => {
  const options = {
    chart: {
      fontFamily: font,
      toolbar: { show: false },
      zoom: { enabled: false },
      parentHeightOffset: 0,
      animations: { enabled: true, speed: 400 },
    },
    colors: props.colors.length ? props.colors : props.series.map((s) => s.color).filter(Boolean),
    dataLabels: { enabled: false },
    legend: { show: props.legend, position: 'top', horizontalAlign: 'left', fontSize: '13px', markers: { size: 5, shape: 'square' }, labels: { colors: '#625F6E' } },
    tooltip: { theme: 'light', style: { fontFamily: font } },
    states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } },
  }

  if (props.type === 'line' || props.type === 'bar') {
    const max = Math.max(1, ...props.series.flatMap((s) => s.data))
    options.grid = { borderColor: '#ECECF1', strokeDashArray: 4, padding: { left: 6, right: 6, top: -10 } }
    options.xaxis = {
      categories: props.categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: muted, fontSize: '12px' }, trim: true, hideOverlappingLabels: true },
      tooltip: { enabled: false },
    }
    options.yaxis = {
      min: 0,
      max: max <= 5 ? max : undefined,
      tickAmount: Math.min(max, 5),
      forceNiceScale: max > 5,
      labels: { style: { colors: muted, fontSize: '12px' }, formatter: (v) => Math.round(v) },
    }
  }

  if (props.type === 'line') {
    options.stroke = { curve: 'straight', width: 2.5 }
    options.markers = { size: 3.5, strokeWidth: 0, hover: { size: 6 } }
  }

  if (props.type === 'bar') {
    options.plotOptions = { bar: { columnWidth: '42%', borderRadius: 4, borderRadiusApplication: 'end' } }
  }

  if (props.type === 'donut') {
    options.labels = props.labels
    options.stroke = { width: 3, colors: ['#fff'] }
    options.plotOptions = { pie: { donut: { size: '72%', labels: { show: false } }, expandOnClick: false } }
  }

  return options
})
</script>

<template>
  <div class="relative">
    <suspense>
      <apex-chart :key="renderKey" :type="type" :height="height" :series="series" :options="options" />
      <template #fallback>
        <div class="animate-pulse rounded-lg bg-canvas" :style="{ height: `${height}px` }" />
      </template>
    </suspense>
    <slot />
  </div>
</template>
