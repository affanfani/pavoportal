<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import TotalAccountByStatus from "@/components/Dashboard/TotalAccountByStatus.vue";
import FinancePartnersOverview from "@/components/Dashboard/FinancePartnersOverview.vue";
import LatestApplications from "@/components/Dashboard/LatestApplications.vue";
import MonthlyActivityByStatus from "@/components/Dashboard/MonthlyActivityByStatus.vue";
import OverallPerformanceStats from "@/components/Dashboard/OverallPerformanceStats.vue";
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
        <div class="col-lg-6 col-xl-5"><LatestApplications /></div>
        <div class="col-lg-6 col-xl-3"><TotalAccountByStatus /></div>
        <div class="col-lg-6 col-xl-4"><FinancePartnersOverview /></div>
        <div class="col-lg-6 col-xl-6"><MonthlyActivityByStatus /></div>
        <div class="col-lg-6 col-xl-6"><OverallPerformanceStats /></div>
      </div>
    </div>
  </div>
</template>
