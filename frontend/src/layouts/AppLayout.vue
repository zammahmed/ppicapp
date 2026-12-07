<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { BriefcaseBusiness, ChevronDown, LayoutDashboard, LogOut, Settings, UserRound, UsersRound } from '@lucide/vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toasts';
import PermissionGuard from '../components/PermissionGuard.vue';

const auth = useAuthStore();
const toasts = useToastStore();
const router = useRouter();
const menuOpen = ref(false);
const menuRoot = ref(null);

function closeOnOutsideClick(event) {
  if (!menuRoot.value?.contains(event.target)) menuOpen.value = false;
}

function closeOnEscape(event) {
  if (event.key === 'Escape') menuOpen.value = false;
}

onMounted(() => {
  document.addEventListener('pointerdown', closeOnOutsideClick);
  document.addEventListener('keydown', closeOnEscape);
});

onUnmounted(() => {
  document.removeEventListener('pointerdown', closeOnOutsideClick);
  document.removeEventListener('keydown', closeOnEscape);
});

async function logout() {
  menuOpen.value = false;
  await auth.logout();
  toasts.success('You have been signed out.');
  router.replace('/login');
}
</script>

<template>
  <div class="min-h-screen lg:flex">
    <aside class="bg-brand-900 px-4 py-5 text-white lg:w-64">
      <div class="mb-8 flex items-center gap-3 px-2">
        <div class="grid h-9 w-9 place-items-center rounded-lg bg-white/10"><BriefcaseBusiness :size="20" aria-hidden="true" /></div>
        <div><p class="font-semibold">Custom ERP</p><p class="text-xs text-blue-200">User Management</p></div>
      </div>
      <nav class="space-y-1">
        <RouterLink v-if="auth.hasPermission('dashboard.view')" to="/dashboard" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/10">
          <LayoutDashboard :size="18" aria-hidden="true" />Dashboard
        </RouterLink>
        <PermissionGuard permission="users.view">
          <RouterLink to="/users" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/10">
            <UsersRound :size="18" aria-hidden="true" />User Management
          </RouterLink>
        </PermissionGuard>
      </nav>
    </aside>
    <div class="min-w-0 flex-1">
      <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
        <div><p class="text-xs text-slate-500">Custom ERP</p><p class="font-semibold">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</p></div>
        <div ref="menuRoot" class="relative">
          <button
            v-tooltip="'Open user menu'"
            type="button"
            class="flex items-center gap-2 rounded-xl p-1.5 pr-2 text-left hover:bg-slate-50"
            :aria-expanded="menuOpen"
            aria-haspopup="menu"
            aria-label="Open user menu"
            @click="menuOpen = !menuOpen"
          >
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700"><UserRound :size="18" aria-hidden="true" /></span>
            <span class="hidden sm:block"><span class="block text-sm font-semibold text-slate-800">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</span><span class="block text-xs text-slate-500">{{ auth.user?.role }}</span></span>
            <ChevronDown :size="16" class="hidden text-slate-400 sm:block" aria-hidden="true" />
          </button>
          <div v-if="menuOpen" role="menu" class="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
            <div class="border-b border-slate-100 px-4 pb-3 pt-2">
              <p class="truncate text-sm font-semibold text-slate-900">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</p>
              <p class="truncate text-xs text-slate-500">{{ auth.user?.email }}</p>
              <p class="mt-1 text-xs text-slate-500">{{ auth.user?.role }} · {{ auth.user?.department }}</p>
            </div>
            <RouterLink to="/profile" role="menuitem" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50" @click="menuOpen = false">
              <UserRound :size="16" aria-hidden="true" />Profile
            </RouterLink>
            <RouterLink to="/settings" role="menuitem" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50" @click="menuOpen = false">
              <Settings :size="16" aria-hidden="true" />User settings
            </RouterLink>
            <div class="my-1 border-t border-slate-100" />
            <button type="button" role="menuitem" class="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50" @click="logout">
              <LogOut :size="16" aria-hidden="true" />Logout
            </button>
          </div>
        </div>
      </header>
      <main class="p-5 lg:p-8"><RouterView /></main>
    </div>
  </div>
</template>
