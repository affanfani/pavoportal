<script setup>
import { computed, watch } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { useIdle, useTimestamp } from "@vueuse/core";

// Loading Stores
const authStore = useAuthStore();
const toastStore = useToastStore();

// time in min to loggout
const sessionTimeOut = 10; //Minutes

// Time in min before logout to show alert
const minToShowAlert = 2 * 60; // firts number represent Minutes

const now = useTimestamp({ interval: 1000 });
const { idle, lastActive } = useIdle(sessionTimeOut * 60 * 1000);

// time to loggout
const minToLoggout = computed(() =>
  Math.floor(sessionTimeOut * 60 - (now.value - lastActive.value) / 1000)
);

// transforms seconds to minutes and seconds
const minSecToLoggout = computed(() => {
  const minutes = Math.floor(minToLoggout.value / 60);
  const seconds = minToLoggout.value % 60;
  return `${minutes} min(s) and ${seconds} sec(s)`;
});

// display only for logged in users
const authToken = computed(() => authStore.getAuthToken);

// wahcting for idle
watch(idle, (idleValue) => {
  if (idleValue && authToken.value !== null) {
    // Show session timeout alert
    toastStore.showToastNotification(
      "Session Expired",
      "Your session has expired. Please sign in again."
    );
    // Sign out user
    authStore.signOutUser();
  }
});
</script>

<template>
  <div
    class="position-fixed toast-container pt-3 top-0 start-50 translate-middle-x"
    style="z-index: 11"
    v-if="minToLoggout <= minToShowAlert"
  >
    <div
      v-if="authToken"
      class="toast show text-bg-warning"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div>
        <div class="toast-header">
          <strong class="me-auto">Are you still with us?</strong>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="toast"
            aria-label="Close"
          ></button>
        </div>
        <div class="toast-body">
          You will be logged out in {{ minSecToLoggout }}
        </div>
      </div>
    </div>
  </div>
</template>
