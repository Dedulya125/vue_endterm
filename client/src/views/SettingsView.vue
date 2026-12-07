<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { KeyRound, UserRound } from 'lucide-vue-next'
import { authApi } from '@/actions/api'
import { useRequest } from '@/composables/useRequest'
import AsyncState from '@/components/ui/AsyncState.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useAuthStore } from '@/store/auth'
import { useWorkspaceStore } from '@/store/workspace'

const auth = useAuthStore()
const workspace = useWorkspaceStore()
const account = useRequest(authApi.me)

const profile = reactive({ name: '', email: '', position: '' })
const savingProfile = ref(false)

const passwordRef = ref()
const password = reactive({ currentPassword: '', newPassword: '', confirm: '' })
const savingPassword = ref(false)

const preview = computed(() => ({ ...auth.user, name: profile.name || auth.user?.name || '' }))
const changed = computed(() => {
  const user = account.data.value
  return !!user && (profile.name !== user.name || profile.email !== user.email || profile.position !== (user.position ?? ''))
})

function fill(user) {
  Object.assign(profile, { name: user.name, email: user.email, position: user.position ?? '' })
}

onMounted(async () => {
  try {
    fill(await account.run())
  } catch {}
})

const profileRules = {
  name: [
    { required: true, message: 'Enter your name' },
    { min: 2, max: 60, message: 'Name must be 2-60 characters' },
  ],
  email: [
    { required: true, message: 'Enter your email' },
    { type: 'email', message: 'Enter a valid email' },
  ],
  position: [{ max: 60, message: 'Keep it under 60 characters' }],
}

const passwordRules = {
  currentPassword: [{ required: true, message: 'Enter your current password' }],
  newPassword: [
    { required: true, message: 'Enter a new password' },
    { min: 6, max: 64, message: 'Password must be 6-64 characters' },
    { pattern: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: 'Use letters and numbers' },
  ],
  confirm: [
    { required: true, message: 'Repeat the new password' },
    {
      validator: (_, value) => (value && value !== password.newPassword ? Promise.reject('Passwords do not match') : Promise.resolve()),
    },
  ],
}

async function saveProfile() {
  savingProfile.value = true
  try {
    const user = await auth.updateProfile({ ...profile, position: profile.position || null })
    account.data.value = user
    fill(user)
    workspace.load(true)
    message.success('Profile updated')
  } catch (e) {
    message.error(e.message)
  } finally {
    savingProfile.value = false
  }
}

async function savePassword() {
  savingPassword.value = true
  try {
    await authApi.changePassword({ currentPassword: password.currentPassword, newPassword: password.newPassword })
    passwordRef.value.resetFields()
    message.success('Password changed')
  } catch (e) {
    message.error(e.message)
  } finally {
    savingPassword.value = false
  }
}
</script>

<template>
  <page-header title="Settings" />

  <async-state
    :loading="account.loading.value"
    :error="account.error.value"
    :ready="!!account.data.value"
    :rows="8"
    @retry="
      account
        .run()
        .then(fill)
        .catch(() => {})
    "
  >
    <div v-if="account.data.value" class="flex max-w-[760px] flex-col gap-5">
      <base-card title="Profile" :icon="UserRound">
        <div class="mb-6 flex items-center gap-4">
          <user-avatar :user="preview" :size="56" :tooltip="false" />
          <div>
            <p class="m-0 font-semibold text-ink">{{ profile.name || '–' }}</p>
            <p class="m-0 text-sm text-muted">{{ profile.position || 'No position yet' }}</p>
          </div>
        </div>
        <a-form :model="profile" :rules="profileRules" layout="vertical" @finish="saveProfile">
          <div class="grid gap-x-4 md:grid-cols-2">
            <a-form-item label="Full name" name="name">
              <a-input v-model:value="profile.name" />
            </a-form-item>
            <a-form-item label="Position" name="position">
              <a-input v-model:value="profile.position" placeholder="Designer" />
            </a-form-item>
          </div>
          <a-form-item label="Email" name="email">
            <a-input v-model:value="profile.email" autocomplete="email" />
          </a-form-item>
          <div class="flex justify-end gap-2">
            <a-button :disabled="!changed" @click="fill(account.data.value)">Cancel</a-button>
            <a-button type="primary" html-type="submit" :disabled="!changed" :loading="savingProfile">Save changes</a-button>
          </div>
        </a-form>
      </base-card>

      <base-card title="Password" :icon="KeyRound">
        <a-form ref="passwordRef" :model="password" :rules="passwordRules" layout="vertical" @finish="savePassword">
          <a-form-item label="Current password" name="currentPassword">
            <a-input-password v-model:value="password.currentPassword" autocomplete="current-password" />
          </a-form-item>
          <div class="grid gap-x-4 md:grid-cols-2">
            <a-form-item label="New password" name="newPassword">
              <a-input-password v-model:value="password.newPassword" autocomplete="new-password" />
            </a-form-item>
            <a-form-item label="Repeat new password" name="confirm">
              <a-input-password v-model:value="password.confirm" autocomplete="new-password" />
            </a-form-item>
          </div>
          <div class="flex justify-end">
            <a-button type="primary" html-type="submit" :loading="savingPassword">Change password</a-button>
          </div>
        </a-form>
      </base-card>
    </div>
  </async-state>
</template>
