import { defineStore } from "pinia";
import router from "@/router";
import axios from "axios";

const PORTAL_API = "http://127.0.0.1:8000";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    isLoggedIn: false,
    authToken: null,
    isApproved: false,
    isAdmin: false,
    accountExists: false,
    user: {
      name: "",
      email: "",
      agencyUID: "",
    },
    magicLinkSent: false,
    emailLogin: null,
  }),

  actions: {
    // send Magic Link
    async sendMagicLink(userEmail) {
      await axios
        .post(PORTAL_API + "/api/v1/auth/login", {
          email: userEmail,
        })
        .then((res) => {
          console.log("send magic Link");
          console.log(res);
          if (res.status === 200) {
            this.emailLogin = userEmail;
            this.magicLinkSent = true;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // Resend Magic Link
    resendMagicLink() {
      this.sendMagicLink(this.emailLogin);
    },

    // Signout User
    signOutUser() {
      this.$reset();
      router.push("/");
    },

    // Get an auth Session token
    async getSessionToken(magicLinkToken) {
      // Post to API to get Session token
      await axios
        .post(PORTAL_API + "/api/v1/auth/gettoken", {
          token: magicLinkToken,
        })
        .then((res) => {
          console.log("Call to get PAVO Session Token");
          console.log(res);
          if (res.status === 200) {
            this.authToken = res.data.sessionToken;
            this.checkSessionAuth(this.authToken);
          }
        })
        .catch((e) => {
          console.log(e);
          this.signOutUser();
        });
      return;
    },
    // checkSession Auth Data
    async checkSessionAuth(authToken) {
      await axios
        // Post to API to check session auth data
        .post(PORTAL_API + "/api/v1/session/check", "", {
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          console.log("Call to get PAVO Session AUth Data");
          console.log(res);
          if (res.status === 200) {
            this.buildAuth(res.data);
            router.push("/portal/dashboard");
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    async buildAuth(sessionData) {
      this.isAdmin = sessionData.isAdmin;
      this.isApproved = sessionData.isApproved;
      this.accountExists = sessionData.accountExists;
      this.user = sessionData.user;
    },
  },

  getters: {
    getLoginSignupEmail(state) {
      return state.emailLogin;
    },
    getMagicLinkSent(state) {
      return state.magicLinkSent;
    },
    getIsApproved(state) {
      return state.isApproved;
    },
    getIsAdmin(state) {
      return state.isAdmin;
    },
    getAuthUser(state) {
      return state.user;
    },
    getAuthToken(state) {
      return state.authToken;
    },
    getAccountExists(state) {
      return state.accountExists;
    },
  },

  persist: {
    storage: sessionStorage,
    key: "pavoAuth",
  },
});
