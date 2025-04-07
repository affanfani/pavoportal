import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import router from "@/router";
import axios from "axios";

export const useSessionStore = defineStore("session", {
  state: () => ({
    authToken: null,
  }),

  actions: {
    // Get an auth Session token
    async getSessionToken(magicLinkToken, tokenType) {
      //Auth store const
      const authStore = useAuthStore();

      // Post to API to get Session token
      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/auth/gettoken", {
          token: magicLinkToken,
          tokenType: tokenType,
        })
        .then(async (res) => {
          if (res.status === 200) {
            this.authToken = res.data.sessionToken;
            // get Auth Variables

            await authStore.checkSessionAuth();
            if (authStore.userRole === "ADMIN") {
              router.push({ name: "applicationcreate" });
            } else {
              router.push({ name: "home" });
            }
            
          }
        })
        .catch((e) => {
          console.log(e);
          authStore.signOutUser();
        });
      return;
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
