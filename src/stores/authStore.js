import { defineStore } from "pinia";
import router from "@/router";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    userAuthData: true,
    userLoginSignupEmail: null,
    userWaitingMagicLink: false,
    userHasBeenInvited: false,
    userHasBeenApproved: false,
  }),

  actions: {
    sendMagicLink(userEmail) {
      this.userLoginSignupEmail = userEmail;
      this.userWaitingMagicLink = true;
      return;
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },
    reSendMagicLink() {
      this.userLoginSignupEmail;
      return;
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },

    signInUser(userFound) {
      this.userWaitingMagicLink = false;
      this.userAuthData = true;
      router.push("/portal");
    },

    signOutUser() {
      this.userWaitingMagicLink = false;
      this.userLoginSignupEmail = null;
      this.userAuthData = null;
      router.push("/");
    },

    fakeNotInvited() {
      this.userAuthData = true;
      this.userWaitingMagicLink = false;
      (this.userHasBeenInvited = false), router.push("/agency");
    },

    fakeLogin() {
      this.userAuthData = true;
      this.userWaitingMagicLink = false;
      this.userHasBeenInvited = true;
      this.userHasBeenApproved = false;
      router.push("/portal");
    },
  },

  getters: {
    getLoginSignupEmail(state) {
      return state.userLoginSignupEmail;
    },
    getUserWaitingMagicLink(state) {
      return state.userWaitingMagicLink;
    },
  },

  persist: {
    storage: localStorage,
    key: "pavoAuth",
  },
});
