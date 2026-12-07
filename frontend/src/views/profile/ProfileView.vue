<script setup>
import { reactive, ref } from 'vue';
import { CircleAlert, KeyRound, LoaderCircle, Save, UserRound } from '@lucide/vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toasts';
import { apiFetch } from '../../services/api';

const auth = useAuthStore();
const toasts = useToastStore();
const form = reactive({ currentPassword: '', newPassword: '' });
const profile = reactive({ firstName: auth.user?.firstName || '', lastName: auth.user?.lastName || '', phone: auth.user?.phone || '' });
const profileError = ref('');
const passwordError = ref('');
const savingProfile = ref(false);
const changingPassword = ref(false);

async function updateProfile() {
  savingProfile.value = true;
  profileError.value = '';
  try {
    const result = await apiFetch('/api/auth/profile', { method: 'PUT', body: JSON.stringify(profile), notify: false });
    auth.user = result.data.user;
    toasts.success('Your profile has been updated.');
  } catch (e) {
    profileError.value = e.message;
    toasts.error(e.message);
  } finally {
    savingProfile.value = false;
  }
}

async function changePassword() {
  changingPassword.value = true;
  passwordError.value = '';
  try {
    await apiFetch('/api/auth/change-password', { method: 'POST', body: JSON.stringify(form), notify: false });
    form.currentPassword = '';
    form.newPassword = '';
    toasts.success('Your password has been changed.');
  } catch (e) {
    passwordError.value = e.errors?.length ? e.errors.map((item) => item.message).join(', ') : e.message;
    toasts.error(passwordError.value);
  } finally {
    changingPassword.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <header class="mb-6"><p class="mb-1 text-sm font-medium text-brand-700">Account</p><h1 class="text-2xl font-bold tracking-tight text-slate-900">Profile settings</h1><p class="mt-1 text-sm text-slate-500">Manage your personal information and sign-in security.</p></header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form class="card overflow-hidden" @submit.prevent="updateProfile">
        <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div class="rounded-lg bg-brand-50 p-2 text-brand-700"><UserRound :size="18" aria-hidden="true" /></div>
          <div><h2 class="font-semibold text-slate-900">Personal information</h2><p class="text-xs text-slate-500">Your name and contact details.</p></div>
        </div>
        <div class="space-y-4 p-5 sm:p-6">
          <div v-if="profileError" role="alert" class="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><CircleAlert class="shrink-0" :size="17" />{{ profileError }}</div>
          <label><span class="field-label">First name <span class="text-red-500">*</span></span><input v-model="profile.firstName" class="input" autocomplete="given-name" required /></label>
          <label><span class="field-label">Last name <span class="text-red-500">*</span></span><input v-model="profile.lastName" class="input" autocomplete="family-name" required /></label>
          <label><span class="field-label">Phone number</span><input v-model="profile.phone" type="tel" class="input" autocomplete="tel" placeholder="Optional" /></label>
          <div class="rounded-lg bg-slate-50 px-4 py-3 text-sm"><p class="text-xs font-medium uppercase tracking-wide text-slate-500">Account</p><p class="mt-1 font-medium text-slate-800">{{ auth.user?.email }}</p><p class="mt-1 text-xs text-slate-500">{{ auth.user?.role }} · {{ auth.user?.department }}</p></div>
        </div>
        <footer class="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-right sm:px-6"><button class="btn-primary gap-2" :disabled="savingProfile"><LoaderCircle v-if="savingProfile" class="animate-spin" :size="16" /><Save v-else :size="16" aria-hidden="true" />{{ savingProfile ? 'Saving…' : 'Save profile' }}</button></footer>
      </form>

      <form class="card overflow-hidden" @submit.prevent="changePassword">
        <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><KeyRound :size="18" aria-hidden="true" /></div>
          <div><h2 class="font-semibold text-slate-900">Change password</h2><p class="text-xs text-slate-500">Choose a strong password to secure your account.</p></div>
        </div>
        <div class="space-y-4 p-5 sm:p-6">
          <div v-if="passwordError" role="alert" class="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><CircleAlert class="shrink-0" :size="17" />{{ passwordError }}</div>
          <label><span class="field-label">Current password <span class="text-red-500">*</span></span><input v-model="form.currentPassword" type="password" class="input" autocomplete="current-password" required /></label>
          <label><span class="field-label">New password <span class="text-red-500">*</span></span><input v-model="form.newPassword" type="password" class="input" autocomplete="new-password" minlength="12" required /><span class="field-hint">At least 12 characters, including uppercase, lowercase, a number, and a symbol.</span></label>
        </div>
        <footer class="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-right sm:px-6"><button class="btn-primary gap-2" :disabled="changingPassword"><LoaderCircle v-if="changingPassword" class="animate-spin" :size="16" /><KeyRound v-else :size="16" aria-hidden="true" />{{ changingPassword ? 'Updating…' : 'Update password' }}</button></footer>
      </form>
    </div>
  </div>
</template>
