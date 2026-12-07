<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { BriefcaseBusiness, CircleAlert, Eye, EyeOff, KeyRound, LoaderCircle, LogIn, UserRound } from '@lucide/vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toasts';

const auth = useAuthStore();
const toasts = useToastStore();
const router = useRouter();
const identifier = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');

async function submit() {
  loading.value = true;
  error.value = '';
  try {
    await auth.login(identifier.value, password.value);
    toasts.success('Signed in successfully.');
    router.replace('/dashboard');
  } catch (e) {
    error.value = e.message;
    toasts.error(e.message);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="relative grid min-h-screen place-items-center overflow-hidden bg-slate-100 px-4 py-10">
    <div class="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
    <div class="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
    <div class="relative w-full max-w-md">
      <div class="mb-6 flex items-center justify-center gap-3">
        <div class="grid h-11 w-11 place-items-center rounded-xl bg-brand-900 text-white shadow-sm"><BriefcaseBusiness :size="22" aria-hidden="true" /></div>
        <span class="text-xl font-bold tracking-tight text-slate-900">Custom ERP</span>
      </div>
      <form class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8" @submit.prevent="submit">
        <div class="mb-7"><h1 class="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h1><p class="mt-2 text-sm text-slate-500">Sign in to access your workspace.</p></div>
        <div v-if="error" role="alert" class="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"><CircleAlert :size="17" aria-hidden="true" />{{ error }}</div>
        <div class="space-y-5">
          <label><span class="field-label">Username or email</span>
            <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="17" aria-hidden="true" /><input v-model="identifier" class="input pl-10" autocomplete="username" placeholder="Enter your username or email" required /></div>
          </label>
          <label><span class="field-label">Password</span>
            <div class="relative"><KeyRound class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="17" aria-hidden="true" /><input v-model="password" :type="showPassword ? 'text' : 'password'" class="input pr-11 pl-10" autocomplete="current-password" placeholder="Enter your password" required /><button v-tooltip="showPassword ? 'Hide password' : 'Show password'" type="button" class="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-400 transition hover:text-slate-700" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword"><EyeOff v-if="showPassword" :size="17" aria-hidden="true" /><Eye v-else :size="17" aria-hidden="true" /></button></div>
          </label>
        </div>
        <button class="btn-primary mt-7 w-full gap-2" :disabled="loading"><LoaderCircle v-if="loading" class="animate-spin" :size="17" /><LogIn v-else :size="17" aria-hidden="true" />{{ loading ? 'Signing in…' : 'Sign in' }}</button>
        <p class="mt-6 text-center text-xs text-slate-400">Secure access to your organization workspace</p>
      </form>
    </div>
  </div>
</template>
