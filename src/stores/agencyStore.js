import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

const PORTAL_API = "http://127.0.0.1:8000";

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
        .post(PORTAL_API + "/api/v1/agencies/", formData, {
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        // if response is 200 ok
        .then((res) => {
          console.log("Post Create new agency Signature");
          console.log(res);
          if (res.status === 200) {
            window.location.href = res.data.signatureURL;
          }
        })
        // Catch error or issues
        .catch((e) => {
          // if agency already exist
          if (e.response.status === 409) {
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
