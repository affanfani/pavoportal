import HoneybadgerVue from "@honeybadger-io/vue";
import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import CoreuiVue from "@coreui/vue-pro";
import router from "./router";

// PrimeVue
import PrimeVue from "primevue/config";
import Aura from "@primevue/themes/aura";
import ToastService from "primevue/toastservice";

// Bootstrap
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap";
import "vue-multiselect/dist/vue-multiselect.min.css";
import "@coreui/coreui/dist/css/coreui.min.css";

// Css Assets
import "./assets/css/main.css";

import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);
app.use(pinia);
app.use(router);

app.use(CoreuiVue);

app.use(ToastService);
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: "false",
    },
  },
});

const config = {
  apiKey: import.meta.env.VITE_HONEYBADGER_API_KEY,
  environment: import.meta.env.VITE_HONEYBADGER_ENV
}

switch (import.meta.env.VITE_HONEYBADGER_ENV) {
  case "local":
    document.title = "Portal | Pavo Insurance - LOCAL";
    break;
  case "staging":
    document.title = "Portal | Pavo Insurance - STAGING";
    break;
  case "development":
    document.title = "Portal | Pavo Insurance - SUB2";
    break;
  default:
    document.title = "Portal | Pavo Insurance";
}

app.use(HoneybadgerVue, config)

app.mount("#app");
