import { defineStore } from 'pinia';
import { apiFetch } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { usePreferencesStore } from './preferences';

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, loading: true }),
  getters: {
    hasPermission: (state) => (permission) => state.user?.permissions?.includes(permission),
  },
  actions: {
    async login(identifier, password) {
      const result = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
        notify: false,
      });
      this.user = result.data.user;
      usePreferencesStore().initialize(this.user.id);
      connectSocket();
      return result;
    },
    async fetchMe() {
      try {
        const result = await apiFetch('/api/auth/me');
        this.user = result.data.user;
        usePreferencesStore().initialize(this.user.id);
        connectSocket();
      } catch {
        this.user = null;
        usePreferencesStore().clearUser();
      } finally {
        this.loading = false;
      }
    },
    async logout() {
      await apiFetch('/api/auth/logout', { method: 'POST' });
      disconnectSocket();
      this.user = null;
      usePreferencesStore().clearUser();
    },
  },
});
