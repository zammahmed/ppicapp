<script setup>
import { onMounted, ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { apiFetch } from '../../services/api';

const auth = useAuthStore();
const stats = ref(null);
onMounted(async () => {
  if (auth.hasPermission('dashboard.view')) {
    try { stats.value = (await apiFetch('/api/dashboard/stats')).data; } catch {}
  }
});
</script>

<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold">Dashboard</h1>
    <div class="grid gap-5 md:grid-cols-3">
      <div class="card p-5"><p class="text-sm text-slate-500">Welcome</p><p class="mt-2 text-xl font-semibold">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</p></div>
      <div class="card p-5"><p class="text-sm text-slate-500">Role</p><p class="mt-2 text-xl font-semibold">{{ auth.user?.role }}</p></div>
      <div class="card p-5"><p class="text-sm text-slate-500">Department</p><p class="mt-2 text-xl font-semibold">{{ auth.user?.department }}</p></div>
    </div>
    <div v-if="stats" class="mt-5 grid gap-5 md:grid-cols-2">
      <div class="card p-5"><p class="text-sm text-slate-500">Total users</p><p class="mt-2 text-3xl font-bold">{{ stats.totalUsers }}</p></div>
      <div class="card p-5"><p class="text-sm text-slate-500">Active users</p><p class="mt-2 text-3xl font-bold">{{ stats.activeUsers }}</p></div>
    </div>
  </div>
</template>
