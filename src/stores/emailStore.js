import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

export const useEmailStore = defineStore("emailSend", {
  actions: {
    async sendFinanceAgreementEmail(applicationUID) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      let response = null;

      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUID +
            "/sendlink/",
          {},
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            console.log(res);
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
