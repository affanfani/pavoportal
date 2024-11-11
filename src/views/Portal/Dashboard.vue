<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed, onBeforeMount, ref } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import TotalAccountByStatus from "@/components/Dashboard/TotalAccountByStatus.vue";
import FinancePartnersOverview from "@/components/Dashboard/FinancePartnersOverview.vue";
import LatestApplications from "@/components/Dashboard/LatestApplications.vue";
import MonthlyActivityByStatus from "@/components/Dashboard/MonthlyActivityByStatus.vue";
import OverallPerformanceStats from "@/components/Dashboard/OverallPerformanceStats.vue";
import GenericLoader from "@/components/Loaders/GenericLoader.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import UploadComponent from "../../components/Applications/UploadComponent.vue";

// Loading Stores
const authStore = useAuthStore();
const loading = ref(true);

// Get isApproved
const isApproved = computed(() => authStore.getIsApproved);

const applicationStore = useApplicationStore();

onBeforeMount(async () => {
  try {
    await applicationStore.getApplications();
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div v-else-if="loading">
      <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
    </div>
    <div class="main-container" v-else>
      <div class="row">
        <div class=" mt-4 d-flex justify-content-between align-items-center">
          <h1>Agency Details</h1>
        <UploadComponent/>
        </div>
        <div class="col-lg-6 col-xl-5"><LatestApplications /></div>
        <div class="col-lg-6 col-xl-3"><TotalAccountByStatus /></div>
        <div class="col-lg-6 col-xl-4"><FinancePartnersOverview /></div>
      </div>
    </div>
  </div>
</template>
