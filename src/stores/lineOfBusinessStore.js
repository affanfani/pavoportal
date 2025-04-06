import { defineStore } from 'pinia';
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore'; // Adjust the path as necessary

export const useLineOfBusinessStore = defineStore("lineOfBusiness", {
  state: () => ({
    lobs: [],
    error: null, 
  }),

  actions: {
    fetchLobs() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      return axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/lob", 
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })
        .then((response) => {
          this.lobs = response.data;
          return response.data;
        })
        .catch((error) => {
          this.lobs = []; 
          this.error = error.message;
          throw error;
        });
    }
  },

  getters: {
    getLobs(state) {
      return state.lobs;
    }
  },
});