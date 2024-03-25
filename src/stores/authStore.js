import { defineStore } from "pinia";
import router from "@/router";

const MAGICLINK_DOMAIN = process.env.VUE_APP_MAGICLINK_DOMAIN;
const PAVO_AUTH_DOMAIN = process.env.VUE_APP_PAVO_AUTH_DOMAIN;

export const useAuthStore = defineStore("auth", {
  state: () => ({
    userAuth: {
      loginData: true,
      loginSignupEmail: null,
      waitingMagicLink: false,
      isInvited: false,
      isApproved: false,
    },
  }),

  actions: {
    sendMagicLink(userEmail) {
      this.userAuth.loginSignupEmail = userEmail;
      this.userAuth.waitingMagicLink = true;
      return;
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },
    reSendMagicLink() {
      this.userAuth.loginSignupEmail;
      return;
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },

    signOutUser() {
      this.userAuth = null;
      router.push("/");
    },

    fakeNotInvited() {
      this.userAuth.loginData = true;
      this.userAuth.waitingMagicLink = false;
      (this.userHasBeenInvited = false), router.push("/agency");
    },

    fakeLogin() {
      this.userAuth.loginData = true;
      this.userAuth.waitingMagicLink = false;
      this.userAuth.isInvited = true;
      this.userAuth.isApproved = false;
      router.push("/portal");
    },

    // Get an auth token
    async getAuth() {
      await axios
        .post(
          `https://${AUTH0_DOMAIN}/oauth/token`,
          {
            client_id: AUTH0_CLIENT_ID,
            client_secret: AUTH0_CLIENT_SECRET,
            audience: AUTH0_AUDIENCE,
            grant_type: "client_credentials",
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((res) => {
          if (res.data && res.data.access_token) {
            this.authToken = res.data.access_token;
          }
        })
        .catch((e) => {
          console.log(e);
        });
    },
    clear() {
      this.authToken = "";
    },
  },

  getters: {
    getLoginSignupEmail(state) {
      return state.userAuth.loginSignupEmail;
    },
    getUserWaitingMagicLink(state) {
      return state.userAuth.waitingMagicLink;
    },
    getUserAuth(state) {
      return state.userAuth;
    },
  },

  persist: {
    storage: sessionStorage,
    key: "pavoAuth",
  },
});
