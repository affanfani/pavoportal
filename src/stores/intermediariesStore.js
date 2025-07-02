import { defineStore } from "pinia";
import axios from "axios";
import { useAuthStore } from "@/stores/authStore"; // Adjust the path as necessary

export const useIntermediaryStore = defineStore("intermediary", {
  state: () => ({
    intermediaries: [],
    localIntermediaries: [],
    error: null,
    localIntermediaryName: [],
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
    },
    addIntermediary(newIntermediary, index) {
      if (newIntermediary && this.localIntermediaries[index] === null) {
        const Intermediary = {
          name: newIntermediary.name,
          address: {
            address1: newIntermediary.address.address1,
            rawAddress: newIntermediary.address.rawAddress,
            city: newIntermediary.address.city,
            state: newIntermediary.address.state,
            zip: newIntermediary.address.zip,
          },
        };
        this.localIntermediaries.push(Intermediary);
        this.localIntermediaryName.push(newIntermediary.name);
      } else if (newIntermediary === null) {
        this.localIntermediaries.push(null);
        this.localIntermediaryName.push(null);
      }
    },
    setIntermediaryAddress(newIntermediary, index) {
      if (this.localIntermediaries[index] === null) {
        const Intermediary = {
          name: this.localIntermediaryName[index],
          address: { ...newIntermediary },
        };
        this.localIntermediaries[index] = Intermediary;
      }
      this.localIntermediaries[index].address = newIntermediary;
      if (
        this.localIntermediaries[index] !== this.localIntermediaries[index].name
      ) {
        this.localIntermediaryName[index] =
          this.localIntermediaries[index].name;
      }
    },
    removeIntermediary(index) {
      this.localIntermediaries.splice(index, 1);
      this.localIntermediaryName.splice(index, 1);
    },
    fetchAllIntermediaries(policyUids = []) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/intermediary/activeinactiveintermediaries",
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
          this.intermediaries = response.data;
        })
        .catch((error) => {
          this.intermediaries = [];
          this.error = error.message;
        });
    }
    
  },

  getters: {
    getIntermediaries: (state) => state.intermediaries,
    getLocalIntermediaries: (state) => state.localIntermediaries,
    getLocalIntermediaryName: (state) => state.localIntermediaryName,
  },
});