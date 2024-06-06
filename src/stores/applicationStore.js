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

    applicationSubmitData: {
      agencyUID: "",
      brokerSignatureEmail: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },

    endorsementData: {
      uid: "",
      isEndorsement: true,
      policies: [],
    },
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
            this.allApplicationsData = res.data.applications;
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
      this.endorsementData.agencyUID = authStore.getAuthUser.agencyUID;
      this.endorsementData.uid = appUID;
      this.endorsementData.policies = formData;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/",
          this.endorsementData,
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
      return;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.applicationSubmitData.insured = insuredData;
    },

    // saves policy array
    async savePolicy(policyData) {
      this.applicationSubmitData.policies = policyData;
    },

    // Buids the application data
    async buildSubmitData() {
      this.applicationSubmitData = {
        agencyUID: this.applicationDetailsData.agencyUID,
        brokerSignatureEmail: this.applicationDetailsData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationDetailsData.insured,
        policies: this.applicationDetailsData.policies,
        uid: this.applicationDetailsData.uid,
      };
    },
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.applicationSubmitData;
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
