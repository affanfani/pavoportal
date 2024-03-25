<script setup>
import { useAuthStore } from "@/stores/authStore";
import TopNavbar from "@/components/TopNavbar.vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import Applications from "@/components/Applications.vue";

const authStore = useAuthStore();
</script>

<template>
  <TopNavbar />
  <div class="container">
    <Applications />
    <NotYetApproved />
  </div>
</template>
