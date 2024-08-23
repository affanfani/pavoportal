import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    totalApplicationsByStatus: {
      totalActive: 0,
      totalLatePaypayment: 0,
      totalIntentToCancel: 0,
      totalPendingApproval: 0,
      totalNeeedSignature: 0,
    },

    totalFinanceMetrics: {},
  }),

  actions: {
    async getFilteredApplications(
      offset = 0,
      filters = {},
      limit = 10000,
      count = false
    ) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all applications
      await axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/", {
          params: {
            agency_uid: authAgencyUUID,
            offset: offset,
            search: filters.search ? filters.search : "",
            status: filters.status ? filters.status : "",
            provider: filters.provider ? filters.provider : "",
            limit: limit,
            count: count,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.applicationSchema.insured = insuredData;
    },

    // saves policy array
    async savePolicyData(policyData) {
      this.applicationSchema.policies = policyData;
    },

    // Buids the application data
    async buildSubmitData() {
      this.applicationSchema = {
        agencyUID: this.applicationDetailsData.agencyUID,
        brokerSignatureEmail: this.applicationDetailsData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationDetailsData.insured,
        policies: this.applicationDetailsData.policies,
        uid: this.applicationDetailsData.uid,
      };
    },

    // Reset the details data to null
    async resetApplicationDetailsData(policyData) {
      this.applicationDetailsData = null;
    },

    // Reset the application schema
    async resetApplicationSchema() {
      this.applicationSchema = {
        agencyUID: "",
        brokerSignatureEmail: "",
        type: "Commercial",
        insured: {},
        policies: [],
      };
    },

    // Reset the endorsement schema
    async resetEndorsementSchema() {
      this.endorsementSchema = {
        uid: "",
        isEndorsement: true,
        policies: [],
      };
    },

    async checkSessionAndErrors(e) {
      // Catch Unauthorized and sign out user
      if (e.response && e.response.status && e.response.status === 401) {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Session Expired",
          "Your session has expired. Please sign in again."
        );
        const authStore = useAuthStore();
        authStore.signOutUser();
      }
      console.log(e);
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.applicationSchema;
    },

    getApplicationsSearch(state) {
      return state.allApplicationsSearch;
    },

    getApplicationDetailsData(state) {
      return state.applicationDetailsData;
    },

    getApplicationResponseUID(state) {
      return state.applicationDetailsData.uid;
    },

    getIsLoadingApplication(state) {
      return state.isLoadingApplication;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoApplications",
  // },
});
