import { defineStore } from "pinia";
import { useSessionStore } from "@/stores/sessionStore";
import router from "@/router";
import axios from "axios";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    authIsLoading: false,
    // Magiclink and login
    magicLinkSent: false,
    emailLogin: null,
    insuredUserExist:true,

    // auth Session
    authToken: null,
    isApproved: false,
    isAdmin: false,
    isInsured:false,
    accountExists: false,
    userRole: "",
    user: {
      name: "",
      email: "",
      agencyUid: "",
    },
  }),

  actions: {
    // send Magic Link
    async sendMagicLink(userEmail) {
      // check if it has referral
      let referral = "";
      referral = sessionStorage.getItem("referral");

      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/auth/login", {
          email: userEmail,
          referral: referral,
        })
        .then((res) => {
          if (res.status === 200) {
            this.emailLogin = userEmail;
            this.magicLinkSent = true;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return true;
    },


      // send Magic Link
      async sendMagicLinkInsured(userEmail) {
        // check if it has refer
        await axios
          .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/auth/login/insured", {
            email: userEmail,
          })
          .then((res) => {
            if (res.status === 200) {
              this.emailLogin = userEmail;
              this.magicLinkSent = true;
            }
          })
          .catch((e) => {
            this.insuredUserExist=false;
            console.log(e);
          });
        return true;
      },

    // Resend Magic Link
    async resendMagicLink() {
      const sendMagicLink = await this.sendMagicLink(this.emailLogin);
      return sendMagicLink ? true : false;
    },

    // startSessionFrom Magic Link
    async magicLinkAuth() {},

    // checkSession Auth Data
    async checkSessionAuth() {
      // get session Token if null
      if (!this.authToken) {
        const sessionStore = useSessionStore();
        this.authToken = sessionStore.getAuthToken;
      }
      await axios
        // Post to API to check session auth data
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/session/check", "", {
          headers: {
            Authorization: "Bearer " + this.authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            this.buildAuth(res.data);
          }
        })
        .catch((e) => {
          console.log(e);
          this.signOutUser();
        });
      return;
    },

    // Stytch GoogleSSO login
    async loginGoogleSSO() {
      window.location.href =
        import.meta.env.VITE_STYTCH_GOOGLE_SSO +
        "&login_redirect_url=" +
        import.meta.env.VITE_STYTCH_GOOGLE_SSO_REDIRECT +
        "&signup_redirect_url=" +
        import.meta.env.VITE_STYTCH_GOOGLE_SSO_REDIRECT;
    },

    async buildAuth(sessionData) {
      this.userRole = sessionData.userRole;
      this.isAdmin = sessionData.isAdmin;
      this.isApproved = sessionData.isApproved;
      this.accountExists = sessionData.accountExists;
      this.isInsured=sessionData.isInsured;
      this.user = sessionData.user;
    },

    // Signout User
    signOutUser() {
      const sessionStore = useSessionStore();
      sessionStore.$reset();
      this.$reset();

      const currentPath = window.location.pathname;

      if (currentPath.includes("/login/insured")) {
        router.push({ name: "loginInsured" });
      } else if (currentPath.includes("/login")) {
        router.push({ name: "login" });
      } else {
        router.push({ name: "login" }); // Default fallback
      }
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
    getAuthIsLoading(state) {
      return state.authIsLoading;
    },
    getUserRole(state) {
      return state.userRole;
    },
    getInsuredUserExist(state) {
      return state.insuredUserExist;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoAuth",
  // },
});
