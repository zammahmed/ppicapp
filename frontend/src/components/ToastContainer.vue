<script setup>
import { CircleAlert, CircleCheck, Info, X } from '@lucide/vue';
import { useToastStore } from '../stores/toasts';

const toasts = useToastStore();
const icons = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
};
const styles = {
  success: 'text-emerald-600',
  error: 'text-red-600',
  info: 'text-brand-700',
};
</script>

<template>
  <div class="toast-container" aria-label="Notifications" aria-live="polite" aria-relevant="additions">
    <TransitionGroup name="toast">
      <article v-for="toast in toasts.items" :key="toast.id" class="toast-card" :role="toast.type === 'error' ? 'alert' : 'status'">
        <component :is="icons[toast.type]" :size="19" class="mt-0.5 shrink-0" :class="styles[toast.type]" aria-hidden="true" />
        <p class="min-w-0 flex-1 text-sm font-medium">{{ toast.message }}</p>
        <button type="button" class="toast-dismiss" :aria-label="`Dismiss notification: ${toast.message}`" @click="toasts.dismiss(toast.id)">
          <X :size="16" aria-hidden="true" />
        </button>
      </article>
    </TransitionGroup>
  </div>
</template>
