<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ChevronLeft, ChevronRight, CircleAlert, LoaderCircle, Pencil, Plus, Search, Trash2, UserRoundCheck, UserRoundX, UsersRound } from '@lucide/vue';
import { apiFetch } from '../../services/api';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toasts';
import PermissionGuard from '../../components/PermissionGuard.vue';

const auth = useAuthStore();
const toasts = useToastStore();
const users = ref([]);
const pagination = ref({ page: 1, pages: 1, total: 0 });
const search = ref('');
const department = ref('');
const isActive = ref('');
const loading = ref(false);
const error = ref('');
const updatingUserId = ref('');

async function load(page = 1) {
  loading.value = true;
  error.value = '';
  const params = new URLSearchParams({ page: String(page), limit: '20' });
  if (search.value) params.set('search', search.value);
  if (department.value) params.set('department', department.value);
  if (isActive.value) params.set('isActive', isActive.value);
  try {
    const result = await apiFetch(`/api/users?${params}`, { notify: false });
    users.value = result.data.items;
    pagination.value = result.data.pagination;
  } catch (e) {
    error.value = e.message;
    toasts.error(e.message);
  } finally {
    loading.value = false;
  }
}

async function setStatus(user) {
  updatingUserId.value = user.id;
  try {
    await apiFetch(`/api/users/${user.id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: !user.isActive }), notify: false });
    toasts.success(user.isActive ? 'User deactivated.' : 'User activated.');
    await load(pagination.value.page);
  } catch (e) {
    toasts.error(e.message);
  } finally {
    updatingUserId.value = '';
  }
}

async function removeUser(user) {
  if (!confirm(`Delete ${user.username}?`)) return;
  updatingUserId.value = user.id;
  try {
    await apiFetch(`/api/users/${user.id}`, { method: 'DELETE', notify: false });
    toasts.success('User deleted.');
    await load(pagination.value.page);
  } catch (e) {
    toasts.error(e.message);
  } finally {
    updatingUserId.value = '';
  }
}
onMounted(() => load());
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><p class="mb-1 text-sm font-medium text-brand-700">Directory</p><h1 class="text-2xl font-bold tracking-tight text-slate-900">Users</h1><p class="mt-1 text-sm text-slate-500">Manage user accounts, departments, and access.</p></div>
      <PermissionGuard permission="users.create"><RouterLink to="/users/create" class="btn-primary gap-2"><Plus :size="17" aria-hidden="true" />Add user</RouterLink></PermissionGuard>
    </header>

    <div v-if="error" role="alert" class="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <CircleAlert :size="17" aria-hidden="true" />{{ error }}
    </div>

    <section class="card mb-5 p-4 sm:p-5">
      <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800"><Search :size="16" class="text-slate-500" aria-hidden="true" />Search and filter</div>
      <div class="grid gap-3 md:grid-cols-[minmax(220px,1fr)_200px_170px_auto]">
        <div class="relative">
          <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="17" aria-hidden="true" />
          <input v-model="search" class="input pl-10" placeholder="Name, email, username or ID" aria-label="Search users" @keyup.enter="load()" />
        </div>
        <select v-model="department" class="input" aria-label="Filter by department" @change="load()"><option value="">All departments</option><option>PPIC</option><option>SALES</option><option>ENGINEERING</option><option>LOGISTIC</option><option>PRODUCTION</option></select>
        <select v-model="isActive" class="input" aria-label="Filter by status" @change="load()"><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select>
        <button class="btn-secondary" type="button" @click="load()">Apply filters</button>
      </div>
    </section>

    <section class="card overflow-hidden">
      <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div class="flex items-center gap-3"><div class="rounded-lg bg-brand-50 p-2 text-brand-700"><UsersRound :size="18" aria-hidden="true" /></div><div><h2 class="font-semibold text-slate-900">All users</h2><p class="text-xs text-slate-500">{{ pagination.total || 0 }} accounts</p></div></div>
        <span v-if="loading" class="flex items-center gap-2 text-xs text-slate-500"><LoaderCircle class="animate-spin" :size="15" />Loading</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th class="px-5 py-3">User</th><th class="px-5 py-3">Department</th><th class="px-5 py-3">Role</th><th class="px-5 py-3">Status</th><th class="px-5 py-3 text-right">Actions</th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="user in users" :key="user.id" class="transition duration-300 hover:bg-slate-50/70">
              <td class="px-5 py-4"><div class="flex items-center gap-3"><div class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{{ user.firstName?.[0] }}{{ user.lastName?.[0] }}</div><div><RouterLink :to="`/users/${user.id}`" class="font-semibold text-slate-800 hover:text-brand-700">{{ user.firstName }} {{ user.lastName }}</RouterLink><p class="mt-0.5 text-xs text-slate-500">{{ user.email }}</p></div></div></td>
              <td class="px-5 py-4 text-slate-600">{{ user.department }}</td>
              <td class="px-5 py-4"><span class="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{{ user.role }}</span></td>
              <td class="px-5 py-4"><span :class="user.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-100 text-slate-600 ring-slate-500/20'" class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset"><span :class="user.isActive ? 'bg-emerald-500' : 'bg-slate-400'" class="h-1.5 w-1.5 rounded-full" />{{ user.isActive ? 'Active' : 'Inactive' }}</span></td>
              <td class="px-5 py-4"><div class="flex items-center justify-end gap-1">
                <PermissionGuard permission="users.update"><RouterLink v-tooltip="`Edit ${user.username}`" :to="`/users/${user.id}/edit`" class="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-brand-50 hover:text-brand-700" :aria-label="`Edit ${user.username}`"><Pencil :size="16" aria-hidden="true" /></RouterLink></PermissionGuard>
                <PermissionGuard permission="users.activate"><button v-tooltip="user.isActive ? 'Deactivate user' : 'Activate user'" class="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40" :disabled="updatingUserId === user.id" :aria-label="`${user.isActive ? 'Deactivate' : 'Activate'} ${user.username}`" @click="setStatus(user)"><LoaderCircle v-if="updatingUserId === user.id" class="animate-spin" :size="16" /><UserRoundX v-else-if="user.isActive" :size="16" aria-hidden="true" /><UserRoundCheck v-else :size="16" aria-hidden="true" /></button></PermissionGuard>
                <PermissionGuard permission="users.delete"><button v-if="auth.user?.role === 'administrator'" v-tooltip="`Delete ${user.username}`" class="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700" :aria-label="`Delete ${user.username}`" @click="removeUser(user)"><Trash2 :size="16" aria-hidden="true" /></button></PermissionGuard>
              </div></td>
            </tr>
            <tr v-if="!loading && !users.length"><td colspan="5" class="px-5 py-14 text-center"><UsersRound class="mx-auto mb-3 text-slate-300" :size="32" aria-hidden="true" /><p class="font-medium text-slate-700">No users found</p><p class="mt-1 text-sm text-slate-500">Try changing your search or filters.</p></td></tr>
          </tbody>
        </table>
      </div>
      <footer class="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs text-slate-500">Page {{ pagination.page || 1 }} of {{ pagination.pages || 1 }}</p>
        <div class="flex gap-2"><button class="btn-secondary min-h-9 px-3 py-1.5 text-xs" :disabled="loading || pagination.page <= 1" @click="load(pagination.page - 1)"><ChevronLeft :size="15" aria-hidden="true" />Previous</button><button class="btn-secondary min-h-9 px-3 py-1.5 text-xs" :disabled="loading || pagination.page >= pagination.pages" @click="load(pagination.page + 1)">Next<ChevronRight :size="15" aria-hidden="true" /></button></div>
      </footer>
    </section>
  </div>
</template>
