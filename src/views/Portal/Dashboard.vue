<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import TotalAccountByStatus from "@/components/Dashboard/TotalAccountByStatus.vue";

// Loading Stores
const authStore = useAuthStore();

// Get isApproved
const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div class="main-container" v-else>
      <div class="col-sm-4"><TotalAccountByStatus /></div>
    </div>
  </div>
</template>
