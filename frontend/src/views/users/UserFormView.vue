<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, Save, UserRound } from '@lucide/vue';
import { apiFetch } from '../../services/api';
import { useToastStore } from '../../stores/toasts';

const route = useRoute();
const router = useRouter();
const toasts = useToastStore();
const isEdit = computed(() => Boolean(route.params.id));
const roles = ref([]);
const error = ref('');
const loading = ref(true);
const saving = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const form = reactive({ employeeId: '', username: '', email: '', firstName: '', lastName: '', phone: '', department: 'PPIC', position: '', roleId: '', password: '', confirmPassword: '', isActive: true });

onMounted(async () => {
  try {
    if (isEdit.value) {
      const user = (await apiFetch(`/api/users/${route.params.id}`, { notify: false })).data;
      Object.assign(form, user);
    }
    roles.value = (await apiFetch('/api/roles', { notify: false })).data;
    if (!isEdit.value && roles.value.length) {
      form.roleId = roles.value.find((role) => role.name.endsWith('-staff') || role.name === 'sales-admin')?.id || roles.value[0].id;
    }
  } catch (e) {
    error.value = e.message;
    toasts.error(e.message);
  } finally {
    loading.value = false;
  }
});

async function submit() {
  error.value = '';
  if (!isEdit.value && form.password !== form.confirmPassword) {
    error.value = 'Passwords do not match';
    toasts.error(error.value);
    return;
  }
  saving.value = true;
  try {
    if (isEdit.value) {
      const { roleId, password, confirmPassword, isActive, ...update } = form;
      await apiFetch(`/api/users/${route.params.id}`, { method: 'PUT', body: JSON.stringify(update), notify: false });
    } else {
      await apiFetch('/api/users', { method: 'POST', body: JSON.stringify(form), notify: false });
    }
    toasts.success(isEdit.value ? 'User changes saved.' : 'User created.');
    router.replace('/users');
  } catch (e) {
    error.value = e.errors?.length
      ? e.errors.map((item) => item.field ? `${item.field}: ${item.message}` : item.message).join(', ')
      : e.message;
    toasts.error(error.value);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <RouterLink to="/users" class="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-700">
      <ArrowLeft :size="16" aria-hidden="true" />Back to users
    </RouterLink>
    <div class="mb-6 flex items-start gap-4">
      <div class="hidden rounded-xl bg-brand-50 p-3 text-brand-700 sm:block"><UserRound :size="22" aria-hidden="true" /></div>
      <div><h1 class="text-2xl font-bold tracking-tight text-slate-900">{{ isEdit ? 'Edit user' : 'Create user' }}</h1><p class="mt-1 text-sm text-slate-500">{{ isEdit ? 'Update this user’s account details.' : 'Add a new account and assign it to a department.' }}</p></div>
    </div>

    <div v-if="error" role="alert" class="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span class="font-semibold">Unable to load or save user.</span><span>{{ error }}</span>
    </div>
    <div v-if="loading" class="card flex items-center justify-center gap-2 p-12 text-sm text-slate-500"><LoaderCircle class="animate-spin" :size="18" />Loading user details…</div>
    <form v-else class="card overflow-hidden" @submit.prevent="submit">
      <section class="border-b border-slate-100 p-5 sm:p-7">
        <div class="mb-5 flex items-center gap-3">
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600"><UserRound :size="18" aria-hidden="true" /></div>
          <div><h2 class="font-semibold text-slate-900">Personal information</h2><p class="text-xs text-slate-500">Basic details used to identify this account.</p></div>
        </div>
        <div class="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <label><span class="field-label">First name <span class="text-red-500">*</span></span><input v-model="form.firstName" class="input" autocomplete="given-name" required /></label>
          <label><span class="field-label">Last name <span class="text-red-500">*</span></span><input v-model="form.lastName" class="input" autocomplete="family-name" required /></label>
          <label><span class="field-label">Employee ID <span class="text-red-500">*</span></span><input v-model="form.employeeId" class="input" autocomplete="off" required /></label>
          <label><span class="field-label">Phone</span><input v-model="form.phone" class="input" type="tel" autocomplete="tel" placeholder="Optional" /></label>
        </div>
      </section>

      <section class="border-b border-slate-100 p-5 sm:p-7">
        <div class="mb-5 flex items-center gap-3">
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600"><Mail :size="18" aria-hidden="true" /></div>
          <div><h2 class="font-semibold text-slate-900">Account details</h2><p class="text-xs text-slate-500">Sign-in identity and role access.</p></div>
        </div>
        <div class="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <label><span class="field-label">Username <span class="text-red-500">*</span></span><input v-model="form.username" class="input" autocomplete="username" required /></label>
          <label><span class="field-label">Email address <span class="text-red-500">*</span></span><input v-model="form.email" type="email" class="input" autocomplete="email" required /></label>
          <label><span class="field-label">Department <span class="text-red-500">*</span></span><select v-model="form.department" class="input" required><option>PPIC</option><option>SALES</option><option>ENGINEERING</option><option>LOGISTIC</option><option>PRODUCTION</option></select></label>
          <label><span class="field-label">Position</span><input v-model="form.position" class="input" placeholder="Optional" /></label>
          <label><span class="field-label">Role <span class="text-red-500">*</span></span><select v-model="form.roleId" class="input" required><option disabled value="">Select a role</option><option v-for="role in roles" :key="role.id" :value="role.id">{{ role.name }}</option></select><span class="field-hint">Available roles are limited by your access.</span></label>
          <label v-if="!isEdit" class="flex items-center gap-3 self-center rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700"><input v-model="form.isActive" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-brand-500" /><span><span class="block font-medium">Active account</span><span class="text-xs text-slate-500">Allow this user to sign in</span></span></label>
        </div>
      </section>

      <section v-if="!isEdit" class="border-b border-slate-100 p-5 sm:p-7">
        <div class="mb-5 flex items-center gap-3">
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600"><KeyRound :size="18" aria-hidden="true" /></div>
          <div><h2 class="font-semibold text-slate-900">Initial password</h2><p class="text-xs text-slate-500">Use at least 12 characters with uppercase, lowercase, a number, and a symbol.</p></div>
        </div>
        <div class="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <label><span class="field-label">Password <span class="text-red-500">*</span></span><span class="relative block"><input v-model="form.password" :type="showPassword ? 'text' : 'password'" class="input pr-11" autocomplete="new-password" minlength="12" required /><button v-tooltip="showPassword ? 'Hide password' : 'Show password'" type="button" class="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-slate-400 hover:text-slate-700" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword"><EyeOff v-if="showPassword" :size="17" aria-hidden="true" /><Eye v-else :size="17" aria-hidden="true" /></button></span></label>
          <label><span class="field-label">Confirm password <span class="text-red-500">*</span></span><span class="relative block"><input v-model="form.confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" class="input pr-11" autocomplete="new-password" minlength="12" required /><button v-tooltip="showConfirmPassword ? 'Hide password' : 'Show password'" type="button" class="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-slate-400 hover:text-slate-700" :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'" @click="showConfirmPassword = !showConfirmPassword"><EyeOff v-if="showConfirmPassword" :size="17" aria-hidden="true" /><Eye v-else :size="17" aria-hidden="true" /></button></span></label>
        </div>
      </section>

      <footer class="flex flex-col-reverse gap-3 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
        <button class="btn-secondary" type="button" @click="router.push('/users')">Cancel</button>
        <button class="btn-primary gap-2" type="submit" :disabled="saving"><LoaderCircle v-if="saving" class="animate-spin" :size="16" /><Save v-else :size="16" aria-hidden="true" />{{ saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create user' }}</button>
      </footer>
    </form>
  </div>
</template>
