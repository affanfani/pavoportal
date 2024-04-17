/** @format */

import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isLoadingApplication: false,
    allApplicationsData: null,
    applicationViewData: null,

    applicationSubmitData: {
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
      this.applicationSubmitData.agencyUID = authStore.getAuthUser.agencyUID;
      this.applicationSubmitData.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.applicationSubmitData,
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
    async getApplication(applicationUID, showQuotes = false) {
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
            this.applicationViewData.showQuotes = showQuotes;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    // Update Application
    async updateApplication(brokerSignatureEmail) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSubmitData.agencyUID = authStore.getAuthUser.agencyUID;
      this.applicationSubmitData.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isLoadingApplication = true;

      await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            this.applicationSubmitData.uid,
          this.applicationSubmitData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          console.log("Update Application");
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
      this.applicationSubmitData.insured = insuredData;
      console.log(this.applicationSubmitData);
    },

    // saves policy array
    async savePolicy(policyData) {
      this.applicationSubmitData.policies = policyData;
      console.log(this.applicationSubmitData);
    },

    // Buids the application data
    async buildSubmitData() {
      this.applicationSubmitData = {
        agencyUID: this.applicationViewData.agencyUID,
        brokerSignatureEmail: this.applicationViewData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationViewData.insured,
        policies: this.applicationViewData.policies,
        uid: this.applicationViewData.uid,
      };
      console.log(this.applicationSubmitData);
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.applicationSubmitData;
    },

    getApplicationViewData(state) {
      return state.applicationViewData;
    },

    getApplicationResponseUID(state) {
      return state.applicationResponseViewData.uid;
    },

    getIsLoadingCreateApplication(state) {
      return state.isLoadingApplication;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoApplications",
  // },
});
