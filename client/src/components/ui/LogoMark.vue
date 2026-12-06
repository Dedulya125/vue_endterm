<script setup>
defineProps({
  size: { type: Number, default: 32 },
})
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 512 512" aria-hidden="true">
    <defs>
      <linearGradient id="taskbito-logo-bg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#5A3CF2" />
        <stop offset="1" stop-color="#873AFA" />
      </linearGradient>
      <linearGradient id="taskbito-logo-mark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F2EBFF" />
        <stop offset="1" stop-color="#E4D9FA" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="124" fill="url(#taskbito-logo-bg)" />
    <path
      fill="url(#taskbito-logo-mark)"
      fill-rule="evenodd"
      d="M140 140H211L256 185L301 140H372V211L327 256L372 301V372H301L256 327L211 372H140V301L185 256L140 211Z M185 185H327V327H185Z M256 185L327 256L256 327L185 256Z"
    />
  </svg>
</template>
