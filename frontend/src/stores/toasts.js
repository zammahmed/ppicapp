import { defineStore } from 'pinia';

const timers = new Map();
let nextToastId = 1;

export const useToastStore = defineStore('toasts', {
  state: () => ({ items: [] }),
  actions: {
    show(type, message, duration = 4500) {
      const id = nextToastId++;
      this.items.push({ id, type, message });
      timers.set(id, window.setTimeout(() => this.dismiss(id), duration));
      return id;
    },
    success(message, duration) {
      return this.show('success', message, duration);
    },
    error(message, duration) {
      return this.show('error', message, duration);
    },
    info(message, duration) {
      return this.show('info', message, duration);
    },
    dismiss(id) {
      const timer = timers.get(id);
      if (timer) window.clearTimeout(timer);
      timers.delete(id);
      this.items = this.items.filter((item) => item.id !== id);
    },
  },
});
