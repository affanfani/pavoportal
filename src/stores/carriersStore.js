import { defineStore } from 'pinia';
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

export const useCarriersStore = defineStore("carrier", {
  state: () => ({
    carriers: [],
    error: null, 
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
    }
  },

  getters: {
    getCarriers(state) {
      return state.carriers;
    }
  },
});