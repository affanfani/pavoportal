import { defineStore } from "pinia";
import axios from "axios";

export const usePaymentStore = defineStore("payment", {
  state: () => ({
    paymentData: null,
  }),

  actions: {
    async getPaymentdata(applicationUid) {
      // Fetch payment data from API
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/" +
            applicationUid
        )
        .then((res) => {
          if (res.status === 200) {
            // If no payment data found
            if (res.data === null) {
              this.paymentData = false;
              return;
            }
            this.paymentData = res.data;
          }
        })
        .catch((e) => {
          this.paymentData = false;
          console.log(e);
        });
      return;
    },

    async submitPayment(paymentData) {
      // Submit payment data to API
      let response = false;
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments",
          paymentData
        )
        .then((res) => {
          if (res.status === 200) {
            response = true;
          }
        })
        .catch((e) => {
          console.log(e);
          response = false;
        });
      return response;
    },
  },

  getters: {
    getApplicationPaymentData(state) {
      return state.paymentData;
    },
    getPaymentStatus(state) {
      return state.paymentProcessed;
    },
  },
});
