import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { useFileUploadStore } from '@/stores/fileUploadStore';
import axios from "axios";

export const useAgencyStore = defineStore("agency", {
  state: () => ({
    agencyExist: false,
    isLoadingCreate: false,
    IsLoadingGetAgencies: false,
    logo_url: null,
    agenciesData: {},
    agentsData: {}, 
  }),

  actions: {
    // Create New Agency
    async createAgency(formParams) {
      // get Auth and Upload Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/agencies",
          formParams.agencyData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            // Reload page in pending to get new data
            window.location.href = "/pending/";
          }
        })
        // Catch error or issues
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
          // if agency already exist
          if (e.response && e.response.status && e.response.status === 409) {
            this.agencyExist = true;
            this.isLoadingCreate = false;
          }
        });
      return;
    },

    async getLogoFile() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;
      const toastStore = useToastStore();

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/agencies/${authAgencyUid}/logo`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        if (response.status === 200) {
          const { logo_url } = response.data;
          // Check if the logo_url object has a message and its logo_url is null
          if (logo_url && logo_url.message && logo_url.logo_url === null) {
            console.log("No logo uploaded, skipping update.");
            return;
          }
    
          this.logo_url = response.data.logo_url;
        }
      } catch (error) {
        toastStore.showToastNotification(
          "Failed to fetch logo URL",
          "Some unexpected error occured while fetching logo url",
        );
      }
    },

    async uploadLogo(file) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;
      const toastStore = useToastStore();
      const fileUploadStore = useFileUploadStore();
      const extension = file.name.split('.').pop();
      const renamedFile = new File([file], `${authAgencyUid}_logo.${extension}`, {
        type: file.type,
        lastModified: file.lastModified,
      });
      try {
        const uploadedFileName = await fileUploadStore.uploadFile(renamedFile);
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/agencies/${authAgencyUid}/file`,
          {
            params: { file_name: uploadedFileName },
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        if (response.status === 200) {
          this.logo_url = response.data.logo_url;
        }
      } catch (error) {
        toastStore.showToastNotification("Logo upload failed!", "Failed to uplaod logo for this agency");
      }
    },

    async getAgencies() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();
      this.IsLoadingGetAgencies = true;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/agencies`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        if (response.status === 200) {
          this.agenciesData = response.data;
          this.IsLoadingGetAgencies = false;
        }
      } catch (error) {
        toastStore.showToastNotification(
          "Failed to get the agencies",
          "Some unexpected error occured while getting the agencies",
        );
        this.IsLoadingGetAgencies = false;
      }
    },

    async getAgentsByAgency(agencyUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const toastStore = useToastStore();
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/agencies/${agencyUid}/users`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        if (response.status === 200) {
          return response.data;
        }
      } catch (error) {
        toastStore.showToastNotification(
          "Failed to get the agents",
          "Some unexpected error occured while getting the agents",
        );
      }
    }

  },

  getters: {
    getAgencyExits(state) {
      return state.agencyExist;
    },
    getIsLoadingGetAgencies(state) {
      return state.IsLoadingGetAgencies;
    },
    getIsLoadingCreate(state) {
      return state.isLoadingCreate;
    },
    getLogoURL(state){
      return state.logo_url;
    },

    getAgenciesData(state){
      return state.agenciesData;
    }

  },
});
