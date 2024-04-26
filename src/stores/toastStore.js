import { defineStore } from "pinia";

export const useToastStore = defineStore("toast", {
  state: () => ({
    // Toasts Notifications
    toastNotifications: [
      {
        header: "Welcome to Pavo",
        body: "This is a test notification",
      },
    ],
  }),

  actions: {
    removeNotification(index) {
      delete this.toastNotifications[index];
    },
    showToastNotification(header, body) {
      console.log("here");
      const currentTimestamp = new Date().getTime();
      const newToastNotification = {
        header: header,
        body: body,
        timestamp: currentTimestamp,
      };
      this.toastNotifications.push(newToastNotification);
    },
  },

  getters: {
    getToastNotifications(state) {
      return state.toastNotifications;
    },
  },

  // persist: {
  //   storage: sessionStorage,
  //   key: "pavoMain",
  // },
});
