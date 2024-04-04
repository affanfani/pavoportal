<script setup>
import { RouterView } from "vue-router";
import { computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import TopNavbar from "@/components/TopNavbar.vue";

// Check if user is loggedIn
const authStore = useAuthStore();
const authToken = computed(() => authStore.getAuthToken);
const accountExists = computed(() => authStore.getAccountExists);
</script>

<template>
  <TopNavbar v-if="authToken && accountExists" />
  <RouterView />
</template>
