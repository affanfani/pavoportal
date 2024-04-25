<script setup>
import { computed, watch } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useIdle, useTimestamp } from "@vueuse/core";

// Loading Stores
const authStore = useAuthStore();

// time in min to loggout
const sessionTimeOut = 15; //Minutes

// Time in min before logout to show alert
const minToShowAlert = 15 * 60; // firts number represent Minutes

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
  return `${minutes} minute(s) and ${seconds} second(s)`;
});

// display only for logged in users
const authToken = computed(() => authStore.getAuthToken);

// wahcting for idle
watch(idle, (idleValue) => {
  if (idleValue) {
    authStore.signOutUser();
  }
});
</script>

<template>
  <div v-if="authToken">
    <div
      class="alert alert-warning alert-dismissible fade show text-center"
      role="alert"
      v-if="minToLoggout <= minToShowAlert"
    >
      <strong>Are you still with us?</strong> You will be logged out un about
      {{ minSecToLoggout }}
    </div>
  </div>
</template>
