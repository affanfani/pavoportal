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
    //
    async upload_to_temp_bucket(file, applicationUid) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let response = null;

      // Create a new fileData object
      const fileData = new FormData();
      fileData.append("file", file);
      fileData.append("application_uid", applicationUid);
      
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
            response = res.data.fileName;
          }
        })
        // Catch error or issues
        .catch((e) => {
          console.log(e);
        });
      return response;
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
    async uploadSignInsured(signFileName, applicationUid, quoteUid) {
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
