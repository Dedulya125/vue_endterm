<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useWorkspaceStore } from '@/store/workspace'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  team: { type: Object, default: null },
})
const emit = defineEmits(['saved'])

const workspace = useWorkspaceStore()
const formRef = ref()
const saving = ref(false)
const form = reactive({ name: '', memberIds: [] })
const isEdit = computed(() => !!props.team)

const userOptions = computed(() => workspace.options.users.map((u) => ({ value: u.value, label: u.label })))

const rules = {
  name: [
    { required: true, message: 'Enter a team name' },
    { min: 2, max: 40, message: 'Name must be 2-40 characters' },
  ],
  memberIds: [{ required: true, type: 'array', min: 1, message: 'Add at least one member' }],
}

watch(open, (value) => {
  if (!value) return
  Object.assign(form, {
    name: props.team?.name ?? '',
    memberIds: [...(props.team?.memberIds ?? [])],
  })
  formRef.value?.clearValidate()
})

async function submit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    const team = await workspace.saveTeam(props.team?.id, { ...form })
    message.success(isEdit.value ? 'Team updated' : 'Team created')
    open.value = false
    emit('saved', team)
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
    :title="isEdit ? 'Edit team' : 'New team'"
    :ok-text="isEdit ? 'Save' : 'Create'"
    :confirm-loading="saving"
    destroy-on-close
    @ok="submit"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" class="pt-2">
      <a-form-item label="Name" name="name">
        <a-input v-model:value="form.name" v-focus:delay placeholder="Design Team" />
      </a-form-item>
      <a-form-item label="Members" name="memberIds">
        <a-select v-model:value="form.memberIds" mode="multiple" :options="userOptions" option-filter-prop="label" placeholder="Choose people" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
