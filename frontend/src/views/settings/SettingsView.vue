<script setup>
import { onMounted, ref } from 'vue';
import { CircleAlert, LoaderCircle, LockKeyhole, Monitor, Moon, Palette, ShieldCheck, Sun, UsersRound } from '@lucide/vue';
import { useAuthStore } from '../../stores/auth';
import { usePreferencesStore } from '../../stores/preferences';
import { useToastStore } from '../../stores/toasts';
import { apiFetch } from '../../services/api';

const auth = useAuthStore();
const preferences = usePreferencesStore();
const toasts = useToastStore();
const roles = ref([]);
const loading = ref(false);
const error = ref('');
const themes = [
  { id: 'blue', name: 'Ocean blue', color: '#2563eb' },
  { id: 'violet', name: 'Violet', color: '#8b5cf6' },
  { id: 'emerald', name: 'Emerald', color: '#10b981' },
  { id: 'rose', name: 'Rose', color: '#f43f5e' },
];
const modes = [
  { id: 'light', name: 'Light', description: 'A bright, clear workspace.', icon: Sun },
  { id: 'dark', name: 'Dark', description: 'A darker workspace for low light.', icon: Moon },
  { id: 'system', name: 'System', description: 'Follow your device appearance.', icon: Monitor },
];

onMounted(async () => {
  if (!auth.hasPermission('roles.view')) return;
  loading.value = true;
  try {
    roles.value = (await apiFetch('/api/roles', { notify: false })).data;
  } catch (e) {
    error.value = e.message;
    toasts.error(e.message);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <header class="mb-6"><p class="mb-1 text-sm font-medium text-brand-700">Preferences</p><h1 class="text-2xl font-bold tracking-tight text-slate-900">Settings</h1><p class="mt-1 text-sm text-slate-500">Personalize the appearance of your workspace.</p></header>

    <section class="card mb-6 overflow-hidden">
      <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div class="rounded-lg bg-brand-50 p-2 text-brand-700"><Palette :size="18" aria-hidden="true" /></div>
        <div><h2 class="font-semibold text-slate-900">Appearance</h2><p class="text-xs text-slate-500">Preferences are saved on this device for your account.</p></div>
      </div>
      <div class="space-y-7 p-5 sm:p-6">
        <div>
          <div class="mb-3"><h3 class="text-sm font-semibold text-slate-800">Color theme</h3><p class="mt-1 text-xs text-slate-500">Choose an accent color for buttons and highlights.</p></div>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button v-for="theme in themes" :key="theme.id" type="button" class="flex items-center gap-3 rounded-xl border p-3 text-left" :class="preferences.theme === theme.id ? 'border-brand-500 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300'" :aria-pressed="preferences.theme === theme.id" @click="preferences.updateTheme(theme.id)">
              <span class="h-7 w-7 rounded-full shadow-sm" :style="{ backgroundColor: theme.color }" />
              <span class="text-sm font-medium text-slate-700">{{ theme.name }}</span>
            </button>
          </div>
        </div>
        <div>
          <div class="mb-3"><h3 class="text-sm font-semibold text-slate-800">Display mode</h3><p class="mt-1 text-xs text-slate-500">Select light, dark, or follow your system setting.</p></div>
          <div class="grid gap-3 sm:grid-cols-3">
            <button v-for="mode in modes" :key="mode.id" type="button" class="flex items-start gap-3 rounded-xl border p-4 text-left" :class="preferences.mode === mode.id ? 'border-brand-500 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300'" :aria-pressed="preferences.mode === mode.id" @click="preferences.updateMode(mode.id)">
              <span class="rounded-lg bg-slate-100 p-2 text-slate-600"><component :is="mode.icon" :size="18" aria-hidden="true" /></span>
              <span><span class="block text-sm font-semibold text-slate-800">{{ mode.name }}</span><span class="mt-1 block text-xs text-slate-500">{{ mode.description }}</span></span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section v-if="auth.hasPermission('roles.view')" class="card overflow-hidden">
      <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div class="flex items-center gap-3"><div class="rounded-lg bg-brand-50 p-2 text-brand-700"><ShieldCheck :size="18" aria-hidden="true" /></div><div><h2 class="font-semibold text-slate-900">System roles</h2><p class="text-xs text-slate-500">{{ roles.length }} roles configured</p></div></div>
        <LoaderCircle v-if="loading" class="animate-spin text-slate-400" :size="18" aria-label="Loading roles" />
      </div>
      <div v-if="error" role="alert" class="m-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><CircleAlert :size="17" />{{ error }}</div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[560px] text-left text-sm">
          <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th class="px-5 py-3">Role</th><th class="px-5 py-3">Assigned users</th><th class="px-5 py-3">Permissions</th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="role in roles" :key="role.id" class="transition duration-300 hover:bg-slate-50/70">
              <td class="px-5 py-4"><div class="flex items-center gap-3"><span class="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><LockKeyhole :size="17" aria-hidden="true" /></span><div><p class="font-semibold text-slate-800">{{ role.name }}</p><p class="mt-0.5 text-xs text-slate-500">{{ role.description || 'System access role' }}</p></div></div></td>
              <td class="px-5 py-4"><span class="inline-flex items-center gap-2 text-slate-600"><UsersRound :size="15" class="text-slate-400" aria-hidden="true" />{{ role.userCount }}</span></td>
              <td class="px-5 py-4"><span class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{{ role.permissions.length }} permissions</span></td>
            </tr>
            <tr v-if="!loading && !roles.length"><td colspan="3" class="px-5 py-12 text-center text-sm text-slate-500">No roles available.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500">Role assignment and permission changes are managed by authorized administrators.</div>
    </section>
  </div>
</template>
