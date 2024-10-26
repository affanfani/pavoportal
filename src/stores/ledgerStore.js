import axios from "axios";
import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";

export const useLedgerStore = defineStore("ledger", {
  state: () => ({
    ledgerData: [],
    filteredLedgerData: [], // For holding filtered results
    isLoading: false,
    error: null,
  }),

  actions: {
    async fetchLedgerData(applicationUid = null) {
      const authStore = useAuthStore();
      const authAgencyUid = authStore.getAuthUser.agencyUid;
      const storedSession = sessionStorage.getItem("pavoSession");
      const parsedSession = JSON.parse(storedSession);
      const authToken = parsedSession.authToken;

      this.isLoading = true;
      this.error = null;

      const url = new URL(`${import.meta.env.VITE_PAVO_API_URL}/api/v1/ledger`);
      url.searchParams.append("agency_id", authAgencyUid);
      if (applicationUid) {
        url.searchParams.append("application_uid", applicationUid);
      }

      try {
        const res = await axios.get(url.toString(), {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (res.status === 200) {
          this.ledgerData = res.data;
          this.filteredLedgerData = res.data; // Initialize filtered data with all ledgers
          return res.data;
        }
      } catch (e) {
        this.ledgerData = [];
        this.error = e.response?.data?.detail || e.message;
        console.error("Error fetching ledger data:", e);
      } finally {
        this.isLoading = false;
      }
    },

    filterLedgers(searchTerm, selectedStatus) {
      const filters = {};

      // If search term is empty, reset filtered data
      if (searchTerm.length === 0) {
        this.filteredLedgerData = [...this.ledgerData]; // Reset to all data
        return;
      }

      // Prepare filters
      if (searchTerm.length > 2) {
        filters.search = searchTerm.toLowerCase();
      }
      if (selectedStatus) {
        filters.status = selectedStatus;
      }

      // Filter logic
      this.filteredLedgerData = this.ledgerData.filter((entry) => {
        const matchesSearchTerm = entry.insured_name
          .toLowerCase()
          .includes(filters.search);
        const matchesStatus = selectedStatus
          ? entry.status === selectedStatus
          : true;
        return matchesSearchTerm && matchesStatus;
      });
    },
  },

  getters: {
    getData() {
      return state.ledgerData;
    },
    getLedgerData(state) {
      return state.filteredLedgerData.length > 0
        ? state.filteredLedgerData
        : state.ledgerData;
    },
    getIsLoading(state) {
      return state.isLoading;
    },
    getError(state) {
      return state.error;
    },
  },
});
