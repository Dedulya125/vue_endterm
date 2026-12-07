<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Modal, message } from "ant-design-vue";
import { Pencil, Plus, Trash2 } from "lucide-vue-next";
import { projectsApi, tasksApi } from "@/actions/api";
import { useRequest } from "@/composables/useRequest";
import { useQueryFilters } from "@/composables/useQueryFilters";
import AsyncState from "@/components/ui/AsyncState.vue";
import AvatarGroup from "@/components/ui/AvatarGroup.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import StatCard from "@/components/ui/StatCard.vue";
import TaskFilters from "@/components/tasks/TaskFilters.vue";
import TaskTable from "@/components/tasks/TaskTable.vue";
import ProjectFormModal from "@/components/layout/ProjectFormModal.vue";
import { useTasksStore } from "@/store/tasks";
import { useWorkspaceStore } from "@/store/workspace";
import TaskFormModal from "@/components/tasks/TaskFormModal.vue";
import { useTaskModal } from "@/composables/useTaskModal";

const props = defineProps({ id: { type: Number, required: true } });
const router = useRouter();
const tasks = useTasksStore();
const workspace = useWorkspaceStore();
const editing = ref(false);
const project = useRequest(projectsApi.get);
const list = useRequest(tasksApi.list);
const taskModal = useTaskModal();
const { filters, applied, activeCount, reset } = useQueryFilters({
  search: "",
  status: "",
  priority: "",
  assigneeId: 0,
  page: 1,
  sort: "date",
  order: "desc",
});

const icons = {
  total: "list-checks",
  progress: "circle-dashed",
  done: "circle-check",
  overdue: "alarm-clock",
};

const loadProject = () => project.run(props.id).catch(() => {});
const loadList = () =>
  list
    .run({ ...applied.value, projectId: props.id, pageSize: 10 })
    .catch(() => {});

watch(
  () => props.id,
  () => {
    loadProject();
    loadList();
  },
  { immediate: true },
);
watch(applied, loadList);
watch(
  () => tasks.revision,
  () => {
    loadProject();
    loadList();
  },
);

function remove() {
  const { id, name } = project.data.value;
  Modal.confirm({
    title: "Delete this project?",
    content: `“${name}” will be removed. Its tasks stay, but without a project.`,
    okText: "Delete",
    okType: "danger",
    onOk: async () => {
      try {
        await workspace.removeProject(id);
        message.success("Project deleted");
        router.replace({ name: "dashboard" });
      } catch (e) {
        message.error(e.message);
      }
    },
  });
}

function onTableChange({ page, sort, order }) {
  Object.assign(filters, {
    page: page ?? 1,
    sort: sort ?? "date",
    order: order ?? "desc",
  });
}
</script>

<template>
  <async-state
    :loading="project.loading.value"
    :error="project.error.value"
    :ready="!!project.data.value"
    :rows="10"
    @retry="loadProject"
  >
    <template v-if="project.data.value">
      <page-header :title="project.data.value.name">
        <template #actions>
          <avatar-group
            v-if="project.data.value.team"
            :users="project.data.value.team.members"
            :size="30"
            :max="5"
          />
          <a-button
            type="primary"
            class="flex items-center gap-1.5"
            @click="taskModal.create({ projectId: project.data.value.id })"
          >
            <plus :size="16" /> New Task
          </a-button>
          <template v-if="project.data.value.canManage">
            <a-button class="flex items-center gap-1.5" @click="editing = true"
              ><pencil :size="15" /> Edit</a-button
            >
            <a-button danger class="flex items-center gap-1.5" @click="remove"
              ><trash-2 :size="15" /> Delete</a-button
            >
          </template>
        </template>
      </page-header>

      <div class="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <stat-card
          v-for="stat in project.data.value.stats"
          :key="stat.key"
          :item="{ ...stat, icon: icons[stat.key], caption: '' }"
        />
      </div>

      <base-card flush>
        <template #header>
          <div class="flex flex-1 items-center gap-4">
            <span class="font-semibold text-ink">Tasks</span>
            <a-progress
              :percent="project.data.value.progress"
              size="small"
              stroke-color="#593BF2"
              class="m-0 max-w-[240px]"
            />
          </div>
        </template>
        <div class="px-5 pt-4 pb-3">
          <task-filters
            v-model="filters"
            :fields="['search', 'status', 'priority', 'assignee']"
            :active-count="activeCount"
            @reset="reset"
          />
        </div>
        <task-table
          :tasks="list.data.value?.items ?? []"
          :loading="list.loading.value"
          :sort="applied"
          :hide="['project']"
          :pagination="
            list.data.value
              ? {
                  current: list.data.value.page,
                  pageSize: list.data.value.pageSize,
                  total: list.data.value.total,
                  showSizeChanger: false,
                }
              : false
          "
          @change="onTableChange"
        />
      </base-card>

      <project-form-modal
        v-model:open="editing"
        :project="project.data.value"
        @saved="loadProject"
      />
    </template>
  </async-state>
  <task-form-modal
    v-model:open="taskModal.open"
    :task="taskModal.task"
    :defaults="taskModal.defaults"
  />
</template>
