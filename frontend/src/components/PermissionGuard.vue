<script setup>
import { useAuthStore } from '../stores/auth';
defineProps({ permission: { type: String, required: true } });
const auth = useAuthStore();
</script>

<template>
  <slot v-if="auth.hasPermission(permission)" />
</template>
