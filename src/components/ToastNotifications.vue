<script setup>
import { useToastStore } from "@/stores/toastStore";
import { computed } from "vue";

// Loading Stores
const toastStore = useToastStore();

// get notifications from store
const toastNotifications = computed(() => toastStore.getToastNotifications);
console.log(toastNotifications);
// get time of toast notification
const getToastTime = (timestamp) => {
  var toastTimestamp = new Date(timestamp).getTime();
  var currentTimestamp = new Date().getTime();
  const diff = currentTimestamp - toastTimestamp;

  return Math.floor(diff / 1000);
};

// remove toast notification
const handleRemoveToast = (key) => {
  toastStore.removeNotification(key);
};
</script>

<template>
  <div
    class="position-fixed toast-container top-0 end-0 p-3"
    style="z-index: 11"
    v-if="toastNotifications.length > 0"
  >
    <div
      v-for="(notification, key) in toastNotifications"
      :v-key="key"
      class="toast show"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div v-if="notification">
        <div class="toast-header">
          <strong class="me-auto">{{ notification.header }}</strong>

          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="toast"
            aria-label="Close"
            @click="handleRemoveToast(key)"
          ></button>
        </div>
        <div class="toast-body">{{ notification.body }}</div>
      </div>
    </div>
  </div>
</template>
