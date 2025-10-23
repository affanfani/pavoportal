import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { getUserIP } from '@/utils/ipUtil';
import axios from "axios";

export const useFileUploadStore = defineStore("fileUpload", {
  actions: {
    async uploadFile(file) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let response = null;

      // Create a new fileData object
      const fileData = new FormData();
      fileData.append("file", file);

      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/files", fileData, {
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            console.log(res);
            response = res.data.fileName;
          }
        })
        // Catch error or issues
        .catch((e) => {
          console.log(e);
        });
      return response;
    },
    // Upload to temporal bucket
    async upload_to_temp_bucket(file, applicationUid, provider) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let response = null;

      // Create a new fileData object
      const fileData = new FormData();
      fileData.append("file", file);
      fileData.append("application_uid", applicationUid);
      fileData.append("provider", provider);

      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(import.meta.env.VITE_PAVO_API_URL + "/api/v1/signed-agreement-file-analysis/files/upload",           
          fileData, 
          {
            headers: {
              Authorization: "Bearer " + authToken,
              "Content-Type": "multipart/form-data",
            },
          }
      )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            console.log(res);
            response = res.data;
          }
        })
        // Catch error or issues
        .catch((e) => {
          console.log(e);
        });
      return response;
    },
    // Get File Status
    async getFileStatus(file_uuid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      let responseData = null;

      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/signed-agreement-file-analysis/files/status/" + file_uuid,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationFiles = res.data;
            responseData = res.data;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });      
      return responseData  
    },
    // Upload Signature Agent
    async uploadSignAgent(signFileName) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const userEmail = authStore.getAuthUser.email;
      let response = null;

      const userIp = await getUserIP();
      console.log("User IP:", userIp);
      
      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/signatures",
          {
            email: userEmail,
            signatureFileName: signFileName,
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
              "X-User-IP": userIp,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            response = true;
          }
        })
        // Catch error or issues
        .catch((e) => {
          console.log(e);
        });
      return response;
    },

    // Upload Signature Agent
    async uploadSignInsured(signFileName, applicationUid, quoteUid, signerFullName, signerJobTitle) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let response = null;

      const userIp = await getUserIP();
      console.log("User IP:", userIp);
      
      // Call endpoint agencies to add and verify it doesnt exist
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/signatures",
          {
            application_uid: applicationUid,
            quote_uid: quoteUid,
            signatureFileName: signFileName,
            signerFullName: signerFullName,
            signerJobTitle: signerJobTitle,
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
              "X-User-IP": userIp,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            response = true;
          }
        })
        // Catch error or issues
        .catch((e) => {
          console.log(e);
        });
      return response;
    },
  },
});
