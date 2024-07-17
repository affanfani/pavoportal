import { defineStore } from "pinia";
import axios from "axios";

export const usePaymentStore = defineStore("payment", {
  state: () => ({
    paymentData: null,

    paymentSchema: {
      applicationUid: "",
      paymentType: "down_payment",
      paymentMethod: "",
      notes: "",
      creditCard: {},
      bankAccount: {},
    },
  }),

  actions: {
    async getPaymentdata(applicationUID) {
      // Fetch payment data from API
      console.log(applicationUID);
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/" +
            applicationUID
        )
        .then((res) => {
          console.log(res);
          if (res.status === 200) {
            this.paymentData = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },

    async savePayment(data) {
      console.log(data);
      this.paymentData = data;
    },
  },

  getters: {
    getApplicationPaymentData(state) {
      return state.paymentData;
    },
  },
});
