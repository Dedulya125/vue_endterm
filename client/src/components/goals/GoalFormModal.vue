<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { goalsApi } from '@/actions/api'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  goal: { type: Object, default: null },
  defaults: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['saved'])

const formRef = ref()
const saving = ref(false)
const months = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Date(2000, i, 1).toLocaleString('en-US', { month: 'long' }),
}))
const form = reactive({ title: '', description: '', period: 'MONTH', year: new Date().getFullYear(), month: new Date().getMonth() + 1 })
const isEdit = computed(() => !!props.goal)

watch(open, (value) => {
  if (!value) return
  const source = props.goal ?? props.defaults
  Object.assign(form, {
    title: source.title ?? '',
    description: source.description ?? '',
    period: source.period ?? 'MONTH',
    year: source.year ?? new Date().getFullYear(),
    month: source.month ?? new Date().getMonth() + 1,
  })
  formRef.value?.clearValidate()
})

const rules = {
  title: [
    { required: true, message: 'Name your goal' },
    { min: 3, max: 100, message: 'Title must be 3-100 characters' },
  ],
  year: [{ required: true, message: 'Choose a year' }],
  month: [
    {
      validator: (_, value) => (form.period === 'MONTH' && !value ? Promise.reject('Choose a month') : Promise.resolve()),
    },
  ],
}

async function submit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    const payload = { ...form, description: form.description || null, month: form.period === 'MONTH' ? form.month : null }
    const goal = isEdit.value ? await goalsApi.update(props.goal.id, payload) : await goalsApi.create(payload)
    message.success(isEdit.value ? 'Goal updated' : 'Goal created')
    open.value = false
    emit('saved', goal)
  } catch (error) {
    message.error(error.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <a-modal
    v-model:open="open"
    :title="isEdit ? 'Edit goal' : 'New goal'"
    :ok-text="isEdit ? 'Save' : 'Create goal'"
    :confirm-loading="saving"
    destroy-on-close
    @ok="submit"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" class="pt-2">
      <a-form-item label="Period" name="period">
        <a-segmented
          v-model:value="form.period"
          :options="[
            { value: 'MONTH', label: 'Month' },
            { value: 'YEAR', label: 'Year' },
          ]"
          block
        />
      </a-form-item>
      <a-form-item label="Title" name="title">
        <a-input v-model:value="form.title" v-focus:delay placeholder="Launch the new onboarding" />
      </a-form-item>
      <div class="grid grid-cols-2 gap-x-4">
        <a-form-item label="Year" name="year">
          <a-input-number v-model:value="form.year" :min="2000" :max="2100" class="w-full" />
        </a-form-item>
        <a-form-item v-if="form.period === 'MONTH'" label="Month" name="month" :dependencies="['period']">
          <a-select v-model:value="form.month" :options="months" />
        </a-form-item>
      </div>
      <a-form-item label="Notes" name="description">
        <a-textarea v-model:value="form.description" :auto-size="{ minRows: 2, maxRows: 4 }" :maxlength="500" placeholder="Why does it matter?" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
