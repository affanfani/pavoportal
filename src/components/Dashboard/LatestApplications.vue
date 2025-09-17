<script setup>
import router from "@/router";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, ref } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";

// Loading Stores
const applicationStore = useApplicationStore();
const loading = ref(true);

// Get Applications
// const allApplications = computed(() => applicationStore.getAllApplicationsData);

// Get Applications excluding "voided" status
const allApplications = computed(() => {
  return applicationStore.getAllApplicationsData.filter(application => application.status !== 'voided');
});

// Limit of applications to be displayed
const limit = ref(5);

// When Clicking New Quote
const handleShowAll = () => {
  router.push({ name: "applicationsall" });
};

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteAccepted: "Awaiting Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  canceled: "Canceled for NonPayment",
  voided: "Voided",
  completed: "Completed",
  flat_cancelled: "Flat Cancelled"
}));

const handleViewDetails = (applicationUID) => {
  router.push({
    name: "applicationdetails",
    params: { uid: applicationUID },
  });
};
</script>

<template>
  <div class="card mt-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Latest Applications</div>
      <div class="float-end">
        <button @click="handleShowAll" class="btn py-0 btn-info btn-sm">
          Show All
        </button>
      </div>
    </h6>
    <div class="card-body">
      <div v-if="allApplications && allApplications.length > 0">
        <DataTable
          :value="allApplications.slice(0, limit)"
          stripedRows
          removableSort
          tableStyle="min-width: 100%"
        >
          <Column
            field="insuredName"
            header="Insured"
            :sortable="false"
            style="width: 50%"
          >
            <template #body="slotProps">
              {{ slotProps.data.insuredName }}
            </template>
          </Column>

          <Column
            field="status"
            header="Status"
            :sortable="false"
            style="width: 35%"
          >
            <template #body="slotProps">
              <span
                class="badge rounded-pill"
                :class="{
                  'status-bg-select': slotProps.data.status === 'created',
                  'status-bg-signatures': slotProps.data.status === 'quoteAccepted',
                  'status-bg-pending': slotProps.data.status === 'pendingApproval',
                  'status-bg-activated': slotProps.data.status === 'activated',
                  'status-bg-late': slotProps.data.status === 'latePayment',
                  'status-bg-intent': slotProps.data.status === 'intentToCancel',
                  'status-bg-cancelled': slotProps.data.status === 'cancelled',
                  'status-bg-voided': slotProps.data.status === 'voided',
                  'status-bg-completed': slotProps.data.status === 'completed',
                  'status-bg-flat_cancelled': slotProps.data.status === 'flat_cancelled',
                }"
                >{{ statusText[slotProps.data.status] }}</span
              >
            </template>
          </Column>
          <Column>
            <template #body="slotProps">
              <button
                @click="handleViewDetails(slotProps.data.uid)"
                class="btn btn-link btn-sm"
              >
                View&nbsp;Details
              </button>
            </template>
          </Column>
        </DataTable>
      </div>

      <!-- No Applications Message -->
      <div class="text-center" v-else>
        <h5>No Applications Yet</h5>
        <p class="mt-4">
          Wecome to your Pavo Broker Portal.<br /><br />Here you will see an
          overview of all your applications. <br />Ready to get started? Start
          your first quote now.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
button.btn-sm {
  font-size: 12px;
}
table thead th {
  font-size: 14px;
  font-weight: 500;
  color: #006269 !important;
}
table tbody {
  font-size: 13px;
}
.detail-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
  line-height: normal;
}
.card-body {
  height: 350px;
}
@media (max-width: 992px) {
  .card-body {
    height: auto;
  }
}
</style>
