import { defineStore } from "pinia";
import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

export const useInsuredStore = defineStore("insured", {
  state: () => ({
    paymentData: null,
    customPaymentData:null,
    flag:0
  }),

  actions: {
    async getPaymentdata(applicationUid, customAmount=0) {
      // Fetch payment data from API
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/" +
            applicationUid +
            `?custom_amount=${customAmount}`
        )
        .then((res) => {
          if (res.status === 200) {
            // If no payment data found
            if (res.data === null) {
              this.paymentData = false;
              return;
            }
            if(this.flag===0){
              this.paymentData = res.data;
              this.customPaymentData=res.data
              this.flag+=1
            }else{
              this.paymentData = res.data;
            }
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
      // console.log(state)
      return state.paymentData;
    },
    getApplicationCustomPaymentData(state){
      return state.customPaymentData
    },
    getPaymentStatus(state) {
      return state.paymentProcessed;
    },
    
  },
});
