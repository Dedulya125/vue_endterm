<script setup>
import { useRouter } from "vue-router";
import { ChevronDown, LogOut, Settings } from "lucide-vue-next";
import GlobalSearch from "./GlobalSearch.vue";
import UserAvatar from "@/components/ui/UserAvatar.vue";
import { useAuthStore } from "@/store/auth";
import { useWorkspaceStore } from "@/store/workspace";

const router = useRouter();
const auth = useAuthStore();
const workspace = useWorkspaceStore();

function logout() {
  auth.logout();
  workspace.reset();
  router.push({ name: "login" });
}
</script>

<template>
  <a-layout-header
    class="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-4 border-b border-line bg-white px-7 leading-normal"
  >
    <global-search />
    <div class="flex items-center gap-2">
      <a-dropdown v-if="auth.user" :trigger="['click']" placement="bottomRight">
        <button
          class="ml-1 flex items-center gap-2 rounded-full border-0 bg-transparent py-1 pr-1 pl-1 hover:bg-canvas cursor-pointer"
        >
          <user-avatar :user="auth.user" :size="34" :tooltip="false" />
          <span class="hidden text-left leading-tight md:block">
            <span class="block text-sm font-medium text-ink">{{
              auth.user.name
            }}</span>
            <span class="block text-xs text-muted">{{
              auth.user.roleLabel
            }}</span>
          </span>
          <chevron-down :size="16" class="text-muted" />
        </button>
        <template #overlay>
          <a-menu class="min-w-[200px]">
            <a-menu-item key="info" disabled>
              <span class="block text-xs text-muted">{{
                auth.user.email
              }}</span>
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item
              key="settings"
              @click="router.push({ name: 'settings' })"
            >
              <span class="flex items-center gap-2"
                ><settings :size="15" /> Settings</span
              >
            </a-menu-item>
            <a-menu-item key="logout" @click="logout">
              <span class="flex items-center gap-2"
                ><log-out :size="15" /> Sign out</span
              >
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </a-layout-header>
</template>
