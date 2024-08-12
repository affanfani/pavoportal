<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { computed, ref, watch } from "vue";
import GenericLoader from "../Loaders/GenericLoader.vue";

// Status Text depending on status
const STATUS_TEXT = {
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  quoteSelected: "Need Signatures",
  insuredSigned: "Need Signatures",
  brokerSigned: "Need Signatures",
  completed: "Pending Approval",
};

// Helper function to get class names based on status
const getStatusClass = (status) => {
  return {
    'status-bg-select': status === 'created',
    'status-bg-signatures': ['quoteSelected', 'insuredSigned', 'brokerSigned'].includes(status),
    'status-bg-pending': status === 'completed',
    'status-bg-activated': status === 'activated',
    'status-bg-late': status === 'latePayment',
    'status-bg-intent': status === 'intentToCancel',
    'status-bg-cancelled': status === 'cancelled',
  };
};

const applicationStore = useApplicationStore();
const loading = ref(true);

// Computed property for total by status
const totalByStatus = computed(() => {
  const stats = applicationStore.allApplicationsStats || {};
  return [
    { total: stats.activated || 0, status: "activated" },
    { total: stats.latePayment || 0, status: "latePayment" },
    { total: stats.intentToCancel || 0, status: "intentToCancel" },
    { total: stats.needSignatures || 0, status: "quoteSelected" },
    { total: stats.completed || 0, status: "completed" },
  ];
});

// Watch for changes to the allApplicationsStats in the store
watch(
  () => applicationStore.allApplicationsStats,
  (newStats) => {
    if (newStats) {
      loading.value = false;
    }
  },
  { immediate: true } // Runs the watcher immediately if the value is already set
);
</script>

<template>
  <div class="card mt-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Total Applications By Status</div>
    </h6>
    <div class="card-body">
      <template v-if="loading">
        <GenericLoader logoHeight="50vh" loadingText="Getting Stats..." />
      </template>
      <template v-else>
        <DataTable :value="totalByStatus" removableSort>
          <Column field="total" header="Total" sortable style="width: 70%"></Column>
          <Column field="status" header="Status" sortable style="width: 30%">
            <template #body="slotProps">
              <span class="badge rounded-pill" :class="getStatusClass(slotProps.data.status)">
                {{ STATUS_TEXT[slotProps.data.status] }}
              </span>
            </template>
          </Column>
        </DataTable>
      </template>
    </div>
  </div>
</template>

<style scoped>
.card-body {
  height: 350px;
}
@media (max-width: 992px) {
  .card-body {
    height: auto;
  }
}
</style>
