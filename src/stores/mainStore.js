/** @format */

import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useMainStore = defineStore("main", {
  state: () => ({
    applications: {},
  }),

  actions: {},

  getters: {
    getApplicationsData(state) {
      return state.applications;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoMain",
  // },
});
