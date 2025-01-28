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

      axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/lob", 
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })
        .then((response) => {
          this.lobs = response.data;
        })
        .catch((error) => {
          this.lobs = []; 
          this.error = error.message;
        });
    }
  },

  getters: {
    getLobs(state) {
      return state.lobs;
    }
  },
});
