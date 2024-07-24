import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useSignatureStore } from "@/stores/signatureStore";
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

      // get Auth and Signature Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const signStore = useSignatureStore();

      // If file is uploaded then true else False
      if (typeof formParams.files.eoFile === "undefined") {
        formParams.agencyData.eoUpload = false;
      } else {
        formParams.agencyData.eoUpload = true;
      }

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
            // get user to signature if no file
            if (typeof formParams.files.eoFile === "undefined") {
              window.location.href = res.data.signatureURL;

              // else upload file and redirect to signature
            } else {
              // Upload Signature to agency
              signStore.uploadSignature();

              // Upload Eo File to agency
              this.uploadEoFile(res.data, formParams.files.eoFile);
            }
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

    async uploadEoFile(resData, file) {
      // get Auth Variables
      const authStore = useAuthStore();
      const agentEmail = authStore.getAuthUser.email;
      const signatureURL = resData.signatureURL;
      const agencyUID = resData.agencyUID;

      // Create a new FormData object
      const formData = new FormData();

      // Append the file to the FormData object
      formData.append("File", file);
      formData.append("agent_email", agentEmail);
      formData.append("agency_uid", agencyUID);
      formData.append("agency_name", resData.name);

      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(
          "https://hooks.zapier.com/hooks/catch/18694567/37rk2dz/",
          formData
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            window.location.href = signatureURL;
          }
        })
        // Catch error or issues
        .catch((e) => {
          window.location.href = signatureURL;
          console.log(e);
        });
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
