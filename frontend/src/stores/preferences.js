import { defineStore } from 'pinia';

const themes = ['blue', 'violet', 'emerald', 'rose'];
const modes = ['system', 'light', 'dark'];
let systemQuery;
let systemChangeHandler;

function preferenceKey(userId) {
  return `custom-erp-preferences-${userId}`;
}

export const usePreferencesStore = defineStore('preferences', {
  state: () => ({ userId: null, theme: 'blue', mode: 'system' }),
  actions: {
    initialize(userId) {
      this.userId = userId;
      this.theme = 'blue';
      this.mode = 'system';
      try {
        const saved = JSON.parse(localStorage.getItem(preferenceKey(userId)) || '{}');
        if (themes.includes(saved.theme)) this.theme = saved.theme;
        if (modes.includes(saved.mode)) this.mode = saved.mode;
      } catch {
        localStorage.removeItem(preferenceKey(userId));
      }
      this.apply();
    },
    apply() {
      const root = document.documentElement;
      root.dataset.theme = this.theme;
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', this.mode === 'dark' || (this.mode === 'system' && prefersDark));

      if (systemQuery && systemChangeHandler) {
        systemQuery.removeEventListener('change', systemChangeHandler);
        systemChangeHandler = null;
      }
      if (this.mode === 'system') {
        systemQuery = window.matchMedia('(prefers-color-scheme: dark)');
        systemChangeHandler = (event) => {
          document.documentElement.classList.toggle('dark', event.matches);
        };
        systemQuery.addEventListener('change', systemChangeHandler);
      }
    },
    updateTheme(theme) {
      if (!themes.includes(theme)) return;
      this.theme = theme;
      this.save();
    },
    updateMode(mode) {
      if (!modes.includes(mode)) return;
      this.mode = mode;
      this.save();
    },
    save() {
      this.apply();
      if (this.userId) {
        localStorage.setItem(preferenceKey(this.userId), JSON.stringify({
          theme: this.theme,
          mode: this.mode,
        }));
      }
    },
    clearUser() {
      this.userId = null;
      this.theme = 'blue';
      this.mode = 'system';
      this.apply();
    },
  },
});
