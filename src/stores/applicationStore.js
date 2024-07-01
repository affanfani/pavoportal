import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import axios from "axios";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isLoadingApplication: false,
    allApplicationsData: null,
    allApplicationsSearch: null,
    applicationDetailsData: null,

    applicationSchema: {
      agencyUID: "",
      brokerSignatureEmail: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },

    endorsementSchema: {
      uid: "",
      isEndorsement: true,
      policies: [],
    },
  }),

  actions: {
    // Get Applications
    async getApplications(offset = 0) {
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
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            // if offset is 0, then replace the data
            if (offset > 0) {
              this.allApplicationsData = this.allApplicationsData.concat(
                res.data.applications
              );
            } else {
              this.allApplicationsData = res.data.applications;
            }
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    async getFilteredApplications(
      offset = 0,
      limit = 100,
      count = false,
      filters = {}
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
            limit: limit,
            count: count,
            search: filters.search,
            status: filters.status,
            provider: filters.provider,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            this.allApplicationsSearch = res.data.applications;
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // Creates Application
    async createApplication(brokerSignatureEmail) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSchema.agencyUID = authStore.getAuthUser.agencyUID;
      this.applicationSchema.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.applicationSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Application Created",
              "Your application has been created successfully!"
            );
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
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
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // Update Application
    async updateApplication(brokerSignatureEmail) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSchema.agencyUID = authStore.getAuthUser.agencyUID;
      this.applicationSchema.brokerSignatureEmail = brokerSignatureEmail;

      // Start the loader
      this.isLoadingApplication = true;

      await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            this.applicationSchema.uid,
          this.applicationSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Application Updated",
              "Your application has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

    // Send Quotes to Insured
    async sendQuotes(applicationUID, email) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to send quotes
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUID +
            "/quotes/send/",
          {
            email: email,
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Quotes Sent",
              "The quotes for this application have been sent to the Insured!"
            );
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // Accept Quote
    async acceptQuote(quoteUID) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to accept the quote
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/quote/" +
            quoteUID +
            "/accept/",
          {},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Quote Accepted",
              "The Finance Agreement has been sent to the Insured for signature!"
            );
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // create endorsement
    async createEndorsement(formData, appUID) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.endorsementSchema.agencyUID = authStore.getAuthUser.agencyUID;
      this.endorsementSchema.uid = appUID;
      this.endorsementSchema.policies = formData;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.endorsementSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Endorsement Created",
              "Your endorsement(s) has been created successfully!"
            );
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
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
