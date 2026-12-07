<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { apiFetch } from '../../services/api';

const route = useRoute();
const user = ref(null);
onMounted(async () => { user.value = (await apiFetch(`/api/users/${route.params.id}`)).data; });
</script>

<template>
  <div v-if="user">
    <div class="mb-5 flex items-center justify-between"><h1 class="text-2xl font-bold">{{ user.firstName }} {{ user.lastName }}</h1><RouterLink :to="`/users/${user.id}/edit`" class="btn-primary">Edit</RouterLink></div>
    <div class="card grid gap-5 p-6 md:grid-cols-2">
      <p><span class="text-sm text-slate-500">Employee ID</span><br /><strong>{{ user.employeeId }}</strong></p><p><span class="text-sm text-slate-500">Username</span><br /><strong>{{ user.username }}</strong></p>
      <p><span class="text-sm text-slate-500">Email</span><br /><strong>{{ user.email }}</strong></p><p><span class="text-sm text-slate-500">Phone</span><br /><strong>{{ user.phone || '-' }}</strong></p>
      <p><span class="text-sm text-slate-500">Department</span><br /><strong>{{ user.department }}</strong></p><p><span class="text-sm text-slate-500">Position</span><br /><strong>{{ user.position || '-' }}</strong></p>
      <p><span class="text-sm text-slate-500">Role</span><br /><strong>{{ user.role }}</strong></p><p><span class="text-sm text-slate-500">Status</span><br /><strong>{{ user.isActive ? 'Active' : 'Inactive' }}</strong></p>
    </div>
  </div>
</template>
