import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import axios from "axios";

export const useUserStore = defineStore("user", {
  state: () => ({
    users: null,

    userCreateSchema: {
      agencyUID: "",
      invites: [],
    },

    userUpdateSchema: {
      agencyUID: "",
      user: {},
    },
  }),

  actions: {
    // Get Users
    async getUsers() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all Users
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/agencies/" +
            authAgencyUUID +
            "/users",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.users = res.data;
          }
        })
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // Create User
    async createUser(formData) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Populate Create Schema
      this.userCreateSchema.agencyUID = authStore.getAuthUser.agencyUID;
      this.userCreateSchema.invites.push(formData);

      // Call endpoint create User
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/agencies/users",
          this.userCreateSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "User Created",
              "New user has been created successfully!"
            );
          }
        })
        // Catch error or issues
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
          console.log(e);
        });
      return;
    },

    // update Users
    async updateUser(formData) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Populate Update Schema
      this.userUpdateSchema.agencyUID = authStore.getAuthUser.agencyUID;
      this.userUpdateSchema.user = formData;

      // Call endpoint create User
      await axios
        .patch(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/agencies/users",
          this.userUpdateSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        // if response is 200 ok
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "User Updated",
              "User has been updated successfully!"
            );
            return;
          }
        })
        // Catch error or issues
        .catch((e) => {
          // Catch Unauthorized and sign out user
          if (e.response && e.response.status && e.response.status === 401) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Session Expired",
              "Your session has expired. Please sign in again."
            );
            authStore.signOutUser();
          }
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
