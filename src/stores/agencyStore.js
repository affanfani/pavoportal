import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useAgencyStore = defineStore("agency", {
  state: () => ({
    agencyExist: false,
    isLoadingCreate: false,
  }),

  actions: {
    // Create New Agency
    async createAgency(formParams) {
      // Show loader
      this.isLoadingCreate = true;

      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // transform data to send data and files
      const formData = new FormData();
      formData.append("agencyData", JSON.stringify(formParams.agencyData));
      formData.append("eoFile", formParams.files.eoFile);

      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/agencies/",
          formData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            window.location.href = res.data.signatureURL;
          }
        })
        // Catch error or issues
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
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

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoAgency",
  // },
});
