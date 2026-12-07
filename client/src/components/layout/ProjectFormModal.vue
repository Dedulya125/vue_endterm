<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useWorkspaceStore } from '@/store/workspace'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  project: { type: Object, default: null },
})
const emit = defineEmits(['saved'])
const workspace = useWorkspaceStore()
const formRef = ref()
const saving = ref(false)
const form = reactive({ name: '', teamId: null })
const isEdit = computed(() => !!props.project)

const rules = {
  name: [
    { required: true, message: 'Enter a project name' },
    { min: 2, max: 60, message: 'Name must be 2-60 characters' },
  ],
}

watch(open, (value) => {
  if (!value) return
  Object.assign(form, {
    name: props.project?.name ?? '',
    teamId: props.project?.teamId ?? null,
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
    const project = await workspace.saveProject(props.project?.id, { ...form })
    message.success(isEdit.value ? 'Project updated' : 'Project created')
    open.value = false
    emit('saved', project)
  } catch (error) {
    message.error(error.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <a-modal v-model:open="open" :title="isEdit ? 'Edit project' : 'New project'" :ok-text="isEdit ? 'Save' : 'Create'" :confirm-loading="saving" destroy-on-close @ok="submit">
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" class="pt-2">
      <a-form-item label="Name" name="name">
        <a-input v-model:value="form.name" v-focus:delay placeholder="Marketing website" />
      </a-form-item>
      <a-form-item label="Team" name="teamId">
        <a-select
          v-model:value="form.teamId"
          allow-clear
          placeholder="No team"
          :options="workspace.teams.map((t) => ({ value: t.id, label: t.name }))"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
