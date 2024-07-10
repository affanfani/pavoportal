<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import TotalAccountByStatus from "@/components/Dashboard/TotalAccountByStatus.vue";
import FinancePartnersOverview from "@/components/Dashboard/FinancePartnersOverview.vue";

// Loading Stores
const authStore = useAuthStore();

// Get isApproved
const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div class="main-container" v-else>
      <div class="row">
        <div class="col-lg-4"><TotalAccountByStatus /></div>
        <div class="col-lg-4"><FinancePartnersOverview /></div>
      </div>
    </div>
  </div>
</template>
