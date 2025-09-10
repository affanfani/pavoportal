// /stores/sessionStore.js
import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import router from "@/router";
import axios from "axios";

export const useSessionStore = defineStore("session", {
  state: () => ({
    authToken: null,
  }),

  actions: {
    // Obtener token de sesión (y que el backend ponga las cookies SSO)
    async getSessionToken(magicLinkToken, tokenType) {
      const authStore = useAuthStore();

      try {
        const res = await axios.post(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/auth/gettoken`,
          { token: magicLinkToken, tokenType },
          {
            // 🔑 necesario para que el navegador acepte/setee las cookies de otro subdominio
            withCredentials: true,
          }
        );

        if (res.status === 200) {
          // backend devuelve session_token (snake_case)
          const sessionToken = res.data.session_token || res.data.sessionToken || null;
          this.authToken = sessionToken;

          // si quieres que TODAS las requests lleven credenciales:
          // axios.defaults.withCredentials = true;

          await authStore.checkSessionAuth();
          router.push({ name: "home" });
        }
      } catch (e) {
        console.error(e);
        authStore.signOutUser();
      }
    },
  },

  getters: {
    getAuthToken(state) {
      return state.authToken;
    },
  },

  persist: {
    storage: sessionStorage,
    key: "pavoSession",
  },
});
