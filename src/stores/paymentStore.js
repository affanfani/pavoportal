import { defineStore } from "pinia";
import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

export const usePaymentStore = defineStore("payment", {
  state: () => ({
    paymentData: null,
    allPayments: null,
    customPaymentData:null,
    isPayeeSubmitted: false,
    isPolicyHolderSubmitted: false,
    paymentSchema: {
      payeeData: {},
      policyHolderData: {},
      paymentDetails: {}
    },
    flag:0
  }),

  actions: {
    async getPayments() {
      const authStore = useAuthStore();
      const agencyUid = authStore.getAuthUser.agencyUid;
      await axios.get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments/all/?agency_uid=" + agencyUid).then((res)=>{
        if (res.status === 200) {
          this.allPayments = res.data
          return res.data
        }
      }).catch((e)=>{
        this.allPayments = []
        return false
      })
    },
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

    async makePayment() {
      // Submit payment data to API
      const authStore = useAuthStore();
      const agencyUid = authStore.getAuthUser.agencyUid
      let response = false;
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments/create",
          {
            ...this.paymentSchema,
            agencyUid: agencyUid,
          }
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

    async savePayeeData(payeeData) {
      this.paymentSchema.payeeData = payeeData
      this.isPayeeSubmitted = true;
    },

    async savePolicyHolderData(policyHolderData) {
      this.paymentSchema.policyHolderData = policyHolderData
      this.isPolicyHolderSubmitted = true;
    },

    async savePaymentDetails(paymentDetails) {
      this.paymentSchema.paymentDetails = paymentDetails
    },

    async resetPaymentSchema() {
      this.paymentSchema = {
        payeeData: {},
        policyHolderData: {},
        paymentDetails: {}
      };
      this.isPayeeSubmitted = false;
      this.isPolicyHolderSubmitted = false;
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
    getCurrentPaymentData(state) {
      return state.paymentSchema;
    },
    getIsPayeeSubmitted(state) {
      return state.isPayeeSubmitted;
    },
    getIsPolicyHolderSubmitted(state) {
      return state.isPolicyHolderSubmitted;
    }
  },
});
