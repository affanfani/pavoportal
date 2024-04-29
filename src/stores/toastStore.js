import { defineStore } from "pinia";

export const useToastStore = defineStore("toast", {
  state: () => ({
    // Toasts Notifications
    toastNotifications: [],
  }),

  actions: {
    removeNotification(index) {
      delete this.toastNotifications[index];
    },
    showToastNotification(header, body) {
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
