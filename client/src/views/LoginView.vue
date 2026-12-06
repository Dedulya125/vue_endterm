<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, Mail } from 'lucide-vue-next'
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const formRef = ref()
const error = ref('')
const form = reactive({ email: '', password: '' })

const rules = {
  email: [
    { required: true, message: 'Enter your email' },
    { type: 'email', message: 'Enter a valid email' },
  ],
  password: [
    { required: true, message: 'Enter your password' },
    { min: 6, message: 'Password must be at least 6 characters' },
  ],
}

async function submit() {
  error.value = ''
  try {
    await auth.login({ ...form })
    router.replace(route.query.redirect || { name: 'dashboard' })
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <h1 class="m-0 text-[28px] font-semibold text-ink">Welcome back</h1>
  <p class="mt-2 mb-8 text-muted">Sign in to continue planning your week.</p>

  <a-alert v-if="error" type="error" :message="error" show-icon class="mb-5" />

  <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" size="large" @finish="submit">
    <a-form-item label="Email" name="email">
      <a-input v-model:value="form.email" v-focus placeholder="you@company.com" autocomplete="email">
        <template #prefix><mail :size="16" class="text-muted" /></template>
      </a-input>
    </a-form-item>
    <a-form-item label="Password" name="password">
      <a-input-password v-model:value="form.password" placeholder="Your password" autocomplete="current-password">
        <template #prefix><lock :size="16" class="text-muted" /></template>
      </a-input-password>
    </a-form-item>
    <a-button type="primary" html-type="submit" block :loading="auth.loading" class="mt-2">Sign in</a-button>
  </a-form>

  <p class="mt-8 text-center text-sm text-muted">
    New to Taskbito?
    <router-link :to="{ name: 'register' }" class="font-medium">Create an account</router-link>
  </p>
</template>
