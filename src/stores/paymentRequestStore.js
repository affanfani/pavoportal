import { defineStore } from "pinia";
import axios from "axios";
import { effect } from "vue";
import { useAuthStore } from "@/stores/authStore";

export const usePaymentRequestStore = defineStore("payment", {
  state: () => ({
    paymentRequestData: null,
    allPayments: null,
    isPayeeSubmitted: false,
    isPolicyHolderSubmitted: false,
    paymentRequestSchema: {
      payeeData: {},
      policyHolderData: {},
      paymentDetails: {}
    },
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
    async getPaymentRequest(paymentUid) {
      // Fetch payment data from API
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/payment/" +
            paymentUid
        )
        .then((res) => {
          if (res.status === 200) {
            // If no payment data found
            if (res.data === null) {
              this.paymentRequestData = false;
              return;
            }
            this.paymentRequestData = res.data;
          }
        })
        .catch((e) => {
          this.paymentRequestData = false;
          console.log(e);
        });
        
      console.log("Payment Request Data: ", this.paymentRequestData);
      
      return;
      
      
      this.paymentRequestData = {
        paymentUid: "pay_1234",
        agencyUid: "ag_1234",
        status: "created",
        payee: {
          paymentType: "Inbound",
          category: "Broker",
          transaction: "Cancellation",
          transactionType: "Return Premium",
          companyName: "Geoff Brokerage",
          contactName: "Geoff Agent",
          contactEmail: "geoff+agent@pavoinsure.com",
          phoneNumber: "888 555-4258",
        },
        policyHolder: {
          insuredName: "Geoff Insured",
          policyNumber: "POL1234",
          carrierName: "Everspan",
          coverageType: "Auto Liability",
          effectiveDate: "11/02/2024",
          address: "Mainstreet Insured 1",
          city: "Houston",
          state: "TX",
          zip: "77001",
          email: "geoff+insured@pavoinsure.com",
        },
        description: "Description of the payment request",
        accountDetails: {
          accountingNumber: "98765",
          memo: "Memo for the payment request",
          paymentAmount: 1500.59,
          dueDate: "12/15/2024",
        },
        statementPath: "",
      }

      console.log("Payment Request Data: ", this.paymentRequestData);

      return;
    },

    async submitPayment(paymentData) {
      // Submit payment data to API
      let response = false;
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments/payment",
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
      console.log(this.paymentRequestSchema);
      const authStore = useAuthStore();
      const agencyUid = authStore.getAuthUser.agencyUid
      let response = false;
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments/create",
          {
            ...this.paymentRequestSchema,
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
      this.paymentRequestSchema.payeeData = payeeData
      this.isPayeeSubmitted = true;
    },

    async savePolicyHolderData(policyHolderData) {
      this.paymentRequestSchema.policyHolderData = policyHolderData
      this.isPolicyHolderSubmitted = true;
    },

    async savePaymentDetails(paymentDetails) {
      this.paymentRequestSchema.paymentDetails = paymentDetails
    },

    async resetPaymentSchema() {
      this.paymentRequestSchema = {
        payeeData: {},
        policyHolderData: {},
        paymentDetails: {}
      };
      this.isPayeeSubmitted = false;
      this.isPolicyHolderSubmitted = false;
    },

    async resetPaymentRequestDetailsData() {
      this.applicationDetailsData = null;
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
      return state.paymentRequestSchema;
    },
    getIsPayeeSubmitted(state) {
      return state.isPayeeSubmitted;
    },
    getIsPolicyHolderSubmitted(state) {
      return state.isPolicyHolderSubmitted;
    },
    getPaymentRequestDetailsData(state) {
      return state.paymentRequestData;
    }
  },
});
