import { defineStore } from "pinia";
import axios from "axios";
import { effect } from "vue";

export const usePaymentRequestStore = defineStore("payment", {
  state: () => ({
    paymentRequestData: null,
    customPaymentData:null,
    flag:0
  }),

  actions: {
    async getPaymentRequest(paymentUid) {
      this.paymentRequestData = {
        payment_uid: "pay_1234",
        status: "created",
        payee: {
          payment_type: "Inbound",
          category: "Broker",
          transaction: "Cancellation",
          transaction_type: "Return Premium",
          company_name: "Geoff Brokerage",
          contact_name: "Geoff Agent",
          contact_email: "geoff+agent@pavoinsure.com",
          phone_number: "888 555-4258",
        },
        policy_holder: {
          insured_name: "Geoff Insured",
          policy_number: "POL1234",
          carrier_name: "Everspan",
          coverage_type: "Auto Liability",
          effective_date: "11/02/2024",
          address: "Mainstreet Insured 1",
          city: "Houston",
          state: "TX",
          zip: "77001",
          email: "geoff+insured@pavoinsure.com",
        },
        description: "Description of the payment request",
        account_details: {
          account_number: "98765",
          memo: "Memo for the payment request",
          payment_amount: 1500.59,
          due_date: "12/15/2024",
        },
        statement_path: "",
      }

      console.log("Payment Request Data: ", this.paymentRequestData);

      return;
    },

    async getPaymentdata(paymentUid, customAmount=0) {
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
    getPaymentRequestDetailsData(state) {
      return state.paymentRequestData;
    }
  },
});
