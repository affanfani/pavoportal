<script setup>
import { RouterView } from "vue-router";
import { computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import MainLoading from "./components/Loaders/MainLoading.vue";
import TopNavbar from "@/components/TopNavbar.vue";

// Check if user is loggedIn
const authStore = useAuthStore();
const authToken = computed(() => authStore.getAuthToken);
const accountExists = computed(() => authStore.getAccountExists);
const authIsLoading = computed(() => authStore.getAuthIsLoading);
</script>

<template>
  <MainLoading v-if="authIsLoading" />
  <TopNavbar v-if="authToken && accountExists" />
  <RouterView />
</template>
