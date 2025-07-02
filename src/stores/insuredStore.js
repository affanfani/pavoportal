import { defineStore } from "pinia";
import axios from "axios";
import { getUserIP } from "@/utils/ipUtil";
import { useAuthStore } from "@/stores/authStore";

export const useInsuredStore = defineStore("insured", {
  state: () => ({
    paymentData: null,
    paymentHistory: null,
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
        .then(async (res) => {
          if (res.status === 200) {
            // If no payment data found
            if (res.data === null) {
              this.paymentData = false;
              return;
            }
            const calculatedAmountsData = this.calculateAmountsData(res.data.payment_details.amounts_due, res.data.status);
            if(this.flag===0){
              this.paymentData = res.data;
              this.customPaymentData=res.data
              this.updateCustomPaymentData(calculatedAmountsData);
              this.updatePaymentData(calculatedAmountsData);
              this.flag+=1
            }else{
              this.paymentData = res.data;
              this.updatePaymentData(calculatedAmountsData);
            }
          }
        })
        .catch(async (e) => {
          this.paymentData = false;
          console.log(e);
        });
      return;
    },

    async getPaymentHistory(applicationUid) {
      // Fetch payment history from API
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/payments/payment_history/" +
            applicationUid
        )
        .then((res) => {
          if (res.status === 200) {
            // If no payment data found
            if (res.data === null) {
              this.paymentHistory = false;
              return;
            }
            this.paymentHistory = res.data;
          }
        })
        .catch((e) => {
          this.paymentHistory = false;
          console.log(e);
        });
      return;
    },

    async submitPayment(paymentData) {
      // Submit payment data to API
      let error = false;
      let paymentSuccess = false;
      let message = "";
      const userIp = await getUserIP();
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/payments",
          paymentData,
          {
            headers: {
              "X-User-IP": userIp,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            paymentSuccess = res.data.success;
            message = res.data.message
          }
        })
        .catch((e) => {
          error = true;
        });
      return {
        "error": error,
        "success": paymentSuccess,
        "message": message,
      };
    },

    calculateAmountsData(data, status) {
        // Calculate amounts data
        let amountsData = {
          totalAmount: {
            amount: 0,
            ccFee: 0,
            achFee: 0,
          },
          monthlyAmount: {
            amount: 0,
            ccFee: 0,
            achFee: 0,
          },
          lateAmount: {
            amount: 0,
            ccFee: 0,
            achFee: 0,
          },
          monthlyDownAmount: {
            amount: 0,
            ccFee: 0,
            achFee: 0,
          },
          downAmount: {
            amount: 0,
            ccFee: 0,
            achFee: 0,
          },
          monthlyDueDate: null,
        };

        // Iterate through the amount dues
        for (let i = 0; i < data.length; i++) {
          if (data[i].type === "late_payment") {
            amountsData.lateAmount.amount = data[i].amount;
            amountsData.lateAmount.ccFee = data[i].fees.creditCardPayerFee;
            amountsData.lateAmount.achFee = data[i].fees.achPayerFee;
          }
          if (data[i].type === "down_payment") {
            amountsData.downAmount.amount = data[i].amount;
            amountsData.downAmount.ccFee = data[i].fees.creditCardPayerFee;
            amountsData.downAmount.achFee = data[i].fees.achPayerFee;
          }
          if (data[i].type === "monthly_payment") {
            amountsData.monthlyAmount.amount += data[i].amount;
            amountsData.monthlyAmount.ccFee += data[i].fees.creditCardPayerFee;
            amountsData.monthlyAmount.achFee += data[i].fees.achPayerFee;
            if (
              data[i].due_date === "due_now" ||
              amountsData.monthlyDueDate === null ||
              (data[i].due_date !== "due_now" && amountsData.monthlyDueDate !== "due_now" && data[i].due_date < amountsData.monthlyDueDate)
            ) {
              amountsData.monthlyDueDate = data[i].due_date;
            }
          }
          if (status === "quoteAccepted") {
            amountsData.totalAmount.amount = amountsData.downAmount.amount;
            amountsData.totalAmount.ccFee = amountsData.downAmount.ccFee;
            amountsData.totalAmount.achFee = amountsData.downAmount.achFee;
          } else {
            amountsData.totalAmount.amount += data[i].amount;
            amountsData.totalAmount.ccFee += data[i].fees.creditCardPayerFee;
            amountsData.totalAmount.achFee += data[i].fees.achPayerFee;
          }
          
        }

        if (amountsData.downAmount.amount > 0 && amountsData.monthlyAmount.amount > 0 && amountsData.monthlyDueDate == "due_now") {
          amountsData.monthlyDownAmount.amount = amountsData.downAmount.amount + amountsData.monthlyAmount.amount;
          amountsData.monthlyDownAmount.ccFee = amountsData.downAmount.ccFee + amountsData.monthlyAmount.ccFee;
          amountsData.monthlyDownAmount.achFee = amountsData.downAmount.achFee + amountsData.monthlyAmount.achFee;
        }
        
        console.log(amountsData);

        return amountsData;
    },
    updatePaymentData(newData) {
      // Assuming paymentData is an object and you want to merge newData into it
      if (!this.paymentData) {
        this.paymentData = {};
      }
      
      this.paymentData = {...this.paymentData, ...newData};
    },
    updateCustomPaymentData(newData) {
      // Assuming customPaymentData is an object and you want to merge newData into it
      if (!this.customPaymentData) {
        this.customPaymentData = {};
      }
      
      this.customPaymentData = {...this.customPaymentData, ...newData};
    },
  },

  getters: {
    getApplicationPaymentData(state) {
      // console.log(state)
      return state.paymentData;
    },
    getPaymentHistoryData(state) {
      // console.log(state)
      return state.paymentHistory;
    },
    getApplicationCustomPaymentData(state){
      return state.customPaymentData
    },
    getPaymentStatus(state) {
      return state.paymentProcessed;
    },
    
  },
});
