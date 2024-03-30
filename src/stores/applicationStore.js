import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

const PORTAL_API = "http://127.0.0.1:8000";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    allApplicationsData: {},

    newApplicationData: {
      agencyUID: "",
      brokerSignatureEmail: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },
  }),

  actions: {
    // Get Applications
    async getAllApplications() {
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
          if (res.status === 200) {
            this.applications = res.data.applications;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    async saveInsuredInfo(insuredData) {
      this.newApplicationData.insured = insuredData;
      this.newApplicationData.policies = [
        { poliid: 1 },
        { poliid: 2 },
        { poliid: 3 },
      ];
      console.log(this.newApplicationData);
    },
    async savePolicy(policyData) {
      this.newApplicationData.policies = insuredData;
      console.log(this.newApplicationData);
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.newApplicationData;
    },
  },

  persist: {
    storage: sessionStorage,
    key: "pavoApplications",
  },
});
