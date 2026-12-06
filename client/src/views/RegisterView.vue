<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
const router = useRouter()
const formRef = ref()
const error = ref('')
const form = reactive({ name: '', email: '', position: '', password: '', confirm: '', agree: false })

const strength = computed(() => {
  const value = form.password
  let score = 0
  if (value.length >= 8) score++
  if (/\d/.test(value)) score++
  if (/[^A-Za-z0-9]/.test(value)) score++
  return {
    percent: value ? Math.round((Math.max(score, 1) / 3) * 100) : 0,
    label: ['Weak', 'Weak', 'Good', 'Strong'][score],
    color: ['#F04438', '#F04438', '#593BF2', '#12B76A'][score],
  }
})

const rules = {
  name: [
    { required: true, message: 'Enter your name' },
    { min: 2, max: 60, message: 'Name must be 2-60 characters' },
  ],
  email: [
    { required: true, message: 'Enter your email' },
    { type: 'email', message: 'Enter a valid email' },
  ],
  position: [{ max: 60, message: 'Keep it under 60 characters' }],
  password: [
    { required: true, message: 'Create a password' },
    { min: 6, max: 64, message: 'Password must be 6-64 characters' },
    { pattern: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: 'Use letters and numbers' },
  ],
  confirm: [
    { required: true, message: 'Repeat the password' },
    {
      validator: (_, value) => (value && value !== form.password ? Promise.reject('Passwords do not match') : Promise.resolve()),
    },
  ],
  agree: [
    {
      validator: (_, value) => (value ? Promise.resolve() : Promise.reject('Please accept the terms')),
    },
  ],
}

async function submit() {
  error.value = ''
  try {
    await auth.register({ name: form.name, email: form.email, password: form.password, position: form.position || undefined })
    message.success(`Welcome, ${auth.firstName}!`)
    router.replace({ name: 'dashboard' })
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <h1 class="m-0 text-[28px] font-semibold text-ink">Create your account</h1>
  <p class="mt-2 mb-8 text-muted">Start organizing tasks, goals and your team.</p>

  <a-alert v-if="error" type="error" :message="error" show-icon class="mb-5" />

  <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" @finish="submit">
    <div class="grid gap-x-4 sm:grid-cols-2">
      <a-form-item label="Full name" name="name">
        <a-input v-model:value="form.name" v-focus placeholder="Jane Cooper" autocomplete="name" />
      </a-form-item>
      <a-form-item label="Position" name="position">
        <a-input v-model:value="form.position" placeholder="Designer" />
      </a-form-item>
    </div>
    <a-form-item label="Email" name="email">
      <a-input v-model:value="form.email" placeholder="you@company.com" autocomplete="email" />
    </a-form-item>
    <a-form-item label="Password" name="password">
      <a-input-password v-model:value="form.password" placeholder="At least 6 characters" autocomplete="new-password" />
      <div v-if="form.password" class="mt-2 flex items-center gap-3">
        <a-progress :percent="strength.percent" :show-info="false" :stroke-color="strength.color" size="small" class="m-0 flex-1" />
        <span class="w-16 text-right text-xs" :style="{ color: strength.color }">{{ strength.label }}</span>
      </div>
    </a-form-item>
    <a-form-item label="Confirm password" name="confirm" :dependencies="['password']">
      <a-input-password v-model:value="form.confirm" placeholder="Repeat the password" autocomplete="new-password" />
    </a-form-item>
    <a-form-item name="agree">
      <a-checkbox v-model:checked="form.agree">I agree to the terms of use</a-checkbox>
    </a-form-item>
    <a-button type="primary" html-type="submit" block size="large" :loading="auth.loading">Create account</a-button>
  </a-form>

  <p class="mt-8 text-center text-sm text-muted">
    Already have an account?
    <router-link :to="{ name: 'login' }" class="font-medium">Sign in</router-link>
  </p>
</template>
