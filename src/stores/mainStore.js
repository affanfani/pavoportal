import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import router from "@/router";
import axios from "axios";

const PORTAL_API = "http://127.0.0.1:8000";
export const useMainStore = defineStore("main", {
  state: () => ({
    agencyExist: false,
    applications: {},
  }),

  actions: {
    // Create New Agency
    async agencyCreate(formParams) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      console.log(formParams);
      await axios
        .post(PORTAL_API + "/api/v1/agencies/", formParams, {
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          console.log("Post Create new agency Response");
          console.log(res);
          if (res.status === 200) {
            // If Agency Already Exist.
            if (res.data.status_code === 400) {
              this.agencyExist = true;
              router.push("/pending");
            }
            router.push("/");
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // Get Applications
    async getApplications() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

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
    getAgencyExits(state) {
      return state.agencyExist;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoMain",
  // },
});
