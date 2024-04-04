import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

// Main domain for api
const PORTAL_API = "http://127.0.0.1:8000";

export const useMainStore = defineStore("main", {
  state: () => ({
    applications: {},
  }),

  actions: {
    // Get Applications
    async getApplications() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all applications
      await axios
        .get(PORTAL_API + "/api/v1/applications/", {
          params: {
            agency_uid: authAgencyUUID,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          console.log("Get Applications");
          console.log(res);
          if (res.status === 200) {
            this.applications = res.data.applications;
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

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoMain",
  // },
});
