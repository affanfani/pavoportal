/** @format */

import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isCreatingApplication: false,
    allApplicationsData: null,
    applicationViewData: null,

    ApplicationSubmitData: {
      agencyUID: "",
      brokerSignatureEmail: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },
  }),

  actions: {
    // Creates Application
    async createApplication(brokerSignatureEmail) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.ApplicationSubmitData.agencyUID = authStore.getAuthUser.agencyUID;
      this.ApplicationSubmitData.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isCreatingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.ApplicationSubmitData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationResponseViewData = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // GET Application
    async getApplication(applicationUID) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          console.log("Get Application");
          console.log(res);
          if (res.status === 200) {
            this.applicationViewData = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.ApplicationSubmitData.insured = insuredData;
      console.log(this.ApplicationSubmitData);
    },

    // saves policy array
    async savePolicy(policyData) {
      this.ApplicationSubmitData.policies = policyData;
    },

    // Buids the application data
    async buildSubmitData() {
      this.ApplicationSubmitData = {
        agencyUID: this.applicationViewData.agencyUID,
        brokerSignatureEmail: this.applicationViewData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationViewData.insured,
        policies: this.applicationViewData.policies,
      };
      console.log(this.ApplicationSubmitData);
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.ApplicationSubmitData;
    },

    getApplicationViewData(state) {
      return state.applicationViewData;
    },

    getApplicationResponseUID(state) {
      return state.applicationResponseViewData.uid;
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
