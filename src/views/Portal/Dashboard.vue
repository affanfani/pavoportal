<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import TopNavbar from "@/components/TopNavbar.vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import Applications from "@/components/Applications.vue";

const authStore = useAuthStore();

const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
  <TopNavbar />
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div class="main-container" v-else>
      <Applications />
    </div>
  </div>
</template>
