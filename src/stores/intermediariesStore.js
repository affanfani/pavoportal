import { defineStore } from 'pinia';
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore'; // Adjust the path as necessary

export const useIntermediaryStore = defineStore("intermediary", {
  state: () => ({
    intermediaries: [],
    error: null, 
  }),

  actions: {
    fetchIntermediaries() {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/intermediary/list", {
          params: {
            limit: 100000,
            offset: 0,
          },
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })
        .then((response) => {
          this.intermediaries = response.data;
        })
        .catch((error) => {
          this.intermediaries = []; 
          this.error = error.message;
        });
    }
  },

  getters: {
    getIntermediaries(state) {
      return state.intermediaries;
    }
  },
});