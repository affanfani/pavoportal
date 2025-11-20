import { defineStore } from "pinia";
import axios from "axios";
import { getUserIP } from "@/utils/ipUtil";
import { useAuthStore } from "@/stores/authStore";

export const useInsuredStore = defineStore("insured", {
  state: () => ({
    paymentData: null,
    paymentHistory: null,
    customPaymentData:null,
    applicationFiles: null,
    isFilesLoading: null,

    getIsLoadingApplication(state) {
      return state.isLoadingApplication;
    },

    getIsLoadingFiles(state) {
      return state.isFilesLoading;
    },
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
            if(this.flag===0){
              this.paymentData = res.data;
              this.customPaymentData=res.data
              this.flag+=1
            }else{
              this.paymentData = res.data;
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
      let post_date = "";
      const userIp = await getUserIP();

      console.log("Payment Data: ", paymentData);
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
            console.log("Payment response: ", res.data);
            paymentSuccess = res.data.success;
            message = res.data.message;
            post_date = res.data.post_date;
          }
        })
        .catch((e) => {
          error = true;
        });
      return {
        "error": error,
        "success": paymentSuccess,
        "message": message,
        "post_date": post_date
      };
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
    // Get files by appUid
    async getFiles(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      this.isFilesLoading = true;

      const config = authToken
        ? {
            headers: {
              Authorization: "Bearer " + authToken, 
            },
          }
        : {};
            
      try {        
        const res = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/public-files/applications/${appUid}/files`, config
        );

        if (res.status === 200) {
          this.applicationFiles = res.data;
        }
      } catch (e) {
        console.log("Error loading files:". e);
        this.checkSessionAndErrors?.(e);
      }      
      this.isFilesLoading = false;
    },
    // Get presigned URL for a file
    async getFilePresignedUrl(appUid, fileId) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      const config = authToken
        ? {
            headers: {
              Authorization: "Bearer " + authToken, 
            },
          }
        : {};
      
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/public-files/applications/${appUid}/files/${fileId}/presigned-url`, config
          );

        if (response.status === 200) {
          return response.data.url;
        }
      } catch (e) {
        this.checkSessionAndErrors(e);
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          "Could not generate URL for file viewing. Please try again."
        );
      }
      return null;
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
    getApplicationFiles(state) {
      return state.applicationFiles;
    },
    getIsLoadingFiles(state) {
      return state.isFilesLoading;
    },
  },
});
