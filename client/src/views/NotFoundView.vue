<script setup>
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="grid min-h-screen place-items-center bg-white p-6">
    <a-result status="404" title="Page not found" sub-title="The page you are looking for does not exist or was moved.">
      <template #extra>
        <router-link :to="auth.isAuth ? { name: 'dashboard' } : { name: 'login' }">
          <a-button type="primary">{{ auth.isAuth ? 'Back to dashboard' : 'Sign in' }}</a-button>
        </router-link>
      </template>
    </a-result>
  </div>
</template>
