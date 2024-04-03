import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import router from "@/router";
import axios from "axios";

const PORTAL_API = "http://127.0.0.1:8000";

export const useSessionStore = defineStore("session", {
  state: () => ({
    authToken: null,
  }),

  actions: {
    // Get an auth Session token
    async getSessionToken(magicLinkToken) {
      //Auth store const
      const authStore = useAuthStore();
      // Post to API to get Session token
      await axios
        .post(PORTAL_API + "/api/v1/auth/gettoken", {
          token: magicLinkToken,
        })
        .then(async (res) => {
          console.log("Call to get PAVO Session Token");
          console.log(res);
          if (res.status === 200) {
            this.authToken = res.data.sessionToken;
            // get Auth Variables

            await authStore.checkSessionAuth();
            router.push("/portal/dashboard");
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
