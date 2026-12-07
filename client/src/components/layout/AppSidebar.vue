<script setup>
import { computed, h, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { message } from "ant-design-vue";
import {
  CalendarDays,
  LayoutGrid,
  ListTodo,
  CircleHelp,
  Plus,
  Target,
  UserPlus,
  Users,
  UsersRound,
  Folder,
} from "lucide-vue-next";
import LogoMark from "@/components/ui/LogoMark.vue";
import ProjectFormModal from "./ProjectFormModal.vue";
import TeamFormModal from "@/components/teams/TeamFormModal.vue";
import { useAuthStore } from "@/store/auth";
import { useWorkspaceStore } from "@/store/workspace";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const workspace = useWorkspaceStore();
const teamModal = ref(false);
const projectModal = ref(false);

const icon = (component) => () => h(component, { size: 18, strokeWidth: 1.8 });

const items = computed(() => [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: icon(LayoutGrid),
    to: { name: "dashboard" },
  },
  {
    key: "my-tasks",
    label: "My Tasks",
    icon: icon(ListTodo),
    to: { name: "my-tasks" },
  },
  {
    key: "calendar",
    label: "Calendar",
    icon: icon(CalendarDays),
    to: { name: "calendar" },
  },
  { key: "goals", label: "Goals", icon: icon(Target), to: { name: "goals" } },
  ...(auth.isAdmin
    ? [
        {
          key: "users",
          label: "Users",
          icon: icon(Users),
          to: { name: "users" },
        },
      ]
    : []),
]);

const selected = computed(() => {
  const name = route.name;
  if (name === "calendar" || name === "day") return ["calendar"];
  if (typeof name === "string" && name.startsWith("my-tasks"))
    return ["my-tasks"];
  if (name === "task") return ["my-tasks"];
  return [name];
});

function go({ key }) {
  const item = items.value.find((i) => i.key === key);
  if (item) router.push(item.to);
}


async function invite() {
  const link = `${window.location.origin}/register`;
  try {
    await navigator.clipboard.writeText(link);
    message.success("Invite link copied to clipboard");
  } catch {
    message.info(link);
  }
}

const navLink = (active = false) => [
  'flex h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-3 text-sm transition-colors',
  active ? 'bg-primary-50 font-medium text-primary' : 'bg-transparent text-ink hover:bg-canvas hover:text-ink',
]
</script>

<template>
  <a-layout-sider :width="256" theme="light" class="sticky top-0 h-screen border-r border-line">
    <div class="flex h-full flex-col">
      <router-link
        to="/"
        class="flex items-center gap-2.5 px-5 pt-5 pb-4 text-ink"
      >
        <logo-mark :size="30" />
        <span class="text-[17px] font-semibold">Taskbito</span>
      </router-link>

      <div class="flex-1 overflow-y-auto px-3 pb-4">
        <a-menu
          :selected-keys="selected"
          mode="inline"
          :items="items"
          class="[&_.ant-menu-item]:flex [&_.ant-menu-item]:items-center [&_.ant-menu-item]:px-3 [&_.ant-menu-item]:font-medium [&_.ant-menu-item-icon]:text-muted [&_.ant-menu-item-selected_.ant-menu-item-icon]:text-primary"
          @click="go"
        />

        <div class="mt-5 mb-1 flex items-center justify-between px-3">
          <span class="text-xs font-medium tracking-wide text-muted"
            >Projects</span
          >
          <a-tooltip v-if="auth.isAdmin" title="New project">
            <button
              class="grid size-6 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
              @click="projectModal = true"
            >
              <plus :size="15" />
            </button>
          </a-tooltip>
        </div>
        <a-skeleton
          v-if="!workspace.loaded && workspace.loading"
          active
          :title="false"
          :paragraph="{ rows: 4 }"
          class="px-3"
        />
        <nav v-else class="flex flex-col">
          <router-link
            v-for="project in workspace.projects"
            :key="project.id"
            :to="{ name: 'project', params: { id: project.id } }"
            :class="navLink(
              route.name === 'project' &&
              Number(route.params.id) === project.id,
            )"
          >
            <folder :size="17" :stroke-width="1.8" />
            <span class="flex-1 truncate">{{ project.name }}</span>
            <span v-if="project.open" class="text-xs text-muted">{{
              project.open
            }}</span>
          </router-link>
        </nav>

        <div class="mt-5 mb-1 flex items-center justify-between px-3">
          <span class="text-xs font-medium tracking-wide text-muted">Teams</span>
          <a-tooltip v-if="auth.isAdmin" title="New team">
            <button
              class="grid size-6 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
              @click="teamModal = true"
            >
              <plus :size="15" />
            </button>
          </a-tooltip>
        </div>
        <nav class="flex flex-col">
          <router-link
            v-for="team in workspace.teams"
            :key="team.id"
            :to="{ name: 'team', params: { id: team.id } }"
            :class="navLink(route.name === 'team' && Number(route.params.id) === team.id)"
          >
            <users-round :size="17" :stroke-width="1.8" />
            <span class="flex-1 truncate">{{ team.name }}</span>
            <span class="text-xs text-muted">{{ team.memberCount }}</span>
          </router-link>
        </nav>
      </div>

      <div class="border-t border-line px-3 py-3">
        <button :class="navLink()" @click="invite">
          <user-plus :size="17" :stroke-width="1.8" />
          <span>Invite Team</span>
        </button>
        <button :class="navLink()">
          <circle-help :size="17" :stroke-width="1.8" />
          <span>Supports</span>
        </button>
      </div>
    </div>
    <project-form-modal v-model:open="projectModal" />
    <team-form-modal v-model:open="teamModal" @saved="(team) => router.push({ name: 'team', params: { id: team.id } })" />
  </a-layout-sider>
</template>
