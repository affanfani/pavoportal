import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isCreatingApplication: false,
    allApplicationsData: {},
    applicationResponseUID: {},
    applicationViewData: {},

    ApplicationCreateData: {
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
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/", {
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

    // Creates Application
    async createApplication(brokerSignatureEmail) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.ApplicationCreateData.agencyUID = authStore.getAuthUser.agencyUID;
      this.ApplicationCreateData.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isCreatingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.ApplicationCreateData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationResponseUID = res.data.uid;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.ApplicationCreateData.insured = insuredData;
      console.log(this.ApplicationCreateData);
    },

    // saves policy array
    async savePolicy(policyData) {
      this.ApplicationCreateData.policies = policyData;
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.ApplicationCreateData;
    },

    getApplicationViewData(state) {
      return state.ApplicationViewData;
    },

    getApplicationResponseUID(state) {
      return state.applicationResponseUID;
    },

    getIsLoadingCreateApplication(state) {
      return state.isCreatingApplication;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoApplications",
  // },
});
