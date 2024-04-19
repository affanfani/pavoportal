/** @format */

import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

import jsonUsers from "@/assets/json/fakeUsers.json";

export const useUserStore = defineStore("user", {
  state: () => ({
    users: null,
  }),

  actions: {
    // Get Users
    async getUsers() {
      this.users = jsonUsers;
      console.log(this.users);
      return;
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all Users
      await axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/", {
          params: {
            agency_uid: authAgencyUUID,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            this.users = res.data;
          }
        })
        .catch((e) => {
          console.log(e);
        });
      return;
    },
  },

  getters: {
    getAllUsers(state) {
      return state.users;
    },
  },
});
