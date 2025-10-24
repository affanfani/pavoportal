<script setup>
import { RouterView } from "vue-router";
import { computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import TopNavbar from "@/components/TopNavbar.vue";
import IdleTimer from "@/components/IdleTimer.vue";
import ToastNotifications from "./components/ToastNotifications.vue";
import GenericLoader from "./components/Loaders/GenericLoader.vue";
import { useLoader } from "./composables/useLoader";

// Loading Stores
const authStore = useAuthStore();

// Check if user is loggedIn
const authIsLoading = computed(() => authStore.getAuthIsLoading);

const { isLoading, loadingText} = useLoader();
</script>

<template>
  <MainLoading v-if="authIsLoading" />
  <ToastNotifications />
  <IdleTimer />
  <TopNavbar />
  <RouterView />
  <GenericLoader v-if="isLoading" :loading-text="loadingText" />
</template>
