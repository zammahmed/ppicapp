import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AppLayout from '../layouts/AppLayout.vue';
import LoginView from '../views/auth/LoginView.vue';
import DashboardView from '../views/dashboard/DashboardView.vue';
import UsersView from '../views/users/UsersView.vue';
import UserFormView from '../views/users/UserFormView.vue';
import UserDetailView from '../views/users/UserDetailView.vue';
import ProfileView from '../views/profile/ProfileView.vue';
import SettingsView from '../views/settings/SettingsView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView, meta: { public: true } },
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', component: DashboardView, meta: { permission: 'dashboard.view' } },
        { path: 'users', component: UsersView, meta: { permission: 'users.view' } },
        { path: 'users/create', component: UserFormView, meta: { permission: 'users.create' } },
        { path: 'users/:id', component: UserDetailView, meta: { permission: 'users.view-details' } },
        { path: 'users/:id/edit', component: UserFormView, meta: { permission: 'users.update' } },
        { path: 'profile', component: ProfileView },
        { path: 'settings', component: SettingsView },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.loading) await auth.fetchMe();
  if (!to.meta.public && !auth.user) return '/login';
  if (to.meta.public && auth.user) return '/dashboard';
  if (to.meta.permission && !auth.hasPermission(to.meta.permission)) return '/profile';
});

export default router;
