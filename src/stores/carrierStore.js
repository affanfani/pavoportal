import { defineStore } from "pinia";
import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

export const useCarrierStore = defineStore("carrier", {
  state: () => ({
    localCarrier: [],
    carriers: [],
    error: null,
    localCarrierName: [],
  }),

  actions: {
    fetchCarriers() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/carrier/list", {
          params: {
            limit: 100000,
            offset: 0,
          },
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })
        .then((response) => {
          this.carriers = response.data;
        })
        .catch((error) => {
          this.carriers = [];
          this.error = error.message;
        });
    },
    addCarrier(newCarrier, index) {
      if (newCarrier && this.localCarrier[index] === null) {
        const carrier = {
          name: newCarrier.name,
          address: {
            address1: newCarrier.address.address1,
            rawAddress: newCarrier.address.rawAddress,
            city: newCarrier.address.city,
            state: newCarrier.address.state,
            zip: newCarrier.address.zip,
          },
        };
        this.localCarrier.push(carrier);
        this.localCarrierName.push(newCarrier.name);
      } else if (newCarrier === null) {
        this.localCarrier.push(null);
        this.localCarrierName.push(null);
      }
    },
    setCarrierAddress(newCarrier, index) {
      if (this.localCarrier[index] === null) {
        const carrier = {
          name: this.localCarrierName[index],
          address: { ...newCarrier },
        };
        this.localCarrier[index] = carrier;
      }
      this.localCarrier[index].address = newCarrier;
      if (this.localCarrierName[index] !== this.localCarrier[index].name) {
        this.localCarrierName[index] = this.localCarrier[index].name;
      }
    },
    removeCarrier(index) {
      this.localCarrier.splice(index, 1);
      this.localCarrierName.splice(index, 1);
    },
    fetchAllCarriers(policyUids = []) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/carrier/activeinactivecarriers",
          {
            limit: 100000,
            offset: 0,
            policy_uids: policyUids,
          },
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        )        
        .then((response) => {          
          this.carriers = response.data;
        })
        .catch((error) => {
          this.carriers = [];
          this.error = error.message;
        });
    }

  },

  getters: {
    getCarriers(state) {
      return state.carriers;
    },
    getLocalCarrier(state) {
      return state.localCarrier;
    },
    getLocalCarrierName(state) {
      return state.localCarrierName;
    },
  },
});
