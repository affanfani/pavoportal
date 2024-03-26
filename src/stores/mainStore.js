import { defineStore } from "pinia";
import axios from "axios";

export const useMainStore = defineStore("main", {
  state: () => ({
    applications: {},
  }),

  actions: {
    // Get Applications
    async getApplications() {
      await axios
        .get(`/getApplications.json`)
        .then((res) => {
          console.log("Get Applications");
          console.log(res);
          if (res.status === 200) {
            this.applications = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },
  },

  getters: {
    getApplicationsData(state) {
      return state.applications;
    },
  },

  persist: {
    storage: localStorage,
    key: "pavoMain",
  },
});
