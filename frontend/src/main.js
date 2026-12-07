import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { tooltipDirective } from './directives/tooltip';
import './assets/main.css';

createApp(App)
  .use(createPinia())
  .use(router)
  .directive('tooltip', tooltipDirective)
  .mount('#app');
