import { defineStore } from "pinia";
import axios from "axios";

export const usePaymentStore = defineStore("payment", {
  state: () => ({
    paymentData: null,
  }),

  actions: {
    async getPaymentdata(applicationUID) {
      // Fetch payment data from API
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/" +
            applicationUID
        )
        .then((res) => {
          if (res.status === 200) {
            this.paymentData = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    async submitPayment(paymentData) {
      console.log(paymentData);
    },
  },

  getters: {
    getApplicationPaymentData(state) {
      return state.paymentData;
    },
  },
});
