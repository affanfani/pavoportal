import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import axios from "axios";

export const useAgencyStore = defineStore("agency", {
  state: () => ({
    agencyExist: false,
    isLoadingCreate: false,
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
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/agencies/",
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
  },

  getters: {
    getAgencyExits(state) {
      return state.agencyExist;
    },
    getIsLoadingCreate(state) {
      return state.isLoadingCreate;
    },
  },
});
