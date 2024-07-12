<script setup>
import router from "@/router";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, ref } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Applications
const allApplications = computed(() => applicationStore.getAllApplicationsData);

// Limit of applications to be displayed
const limit = ref(5);

// When Clicking New Quote
const handleNewQuote = () => {
  router.push({ name: "applicationcreate" });
};

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteSelected: "Need Signatures",
  insuredSigned: "Need Signatures",
  brokerSigned: "Need Signatures",
  completed: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  cancelled: "Canceled",
}));

const handleViewDetails = (applicationUID) => {
  router.push({
    name: "applicationdetails",
    params: { uid: applicationUID },
  });
};

// When loading methods to Run :
onBeforeMount(() => {
  // get applications
  applicationStore.getApplications();
});
</script>

<template>
  <div class="card mt-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Latest Applications</div>
      <div class="float-end">
        <button @click="handleNewQuote" class="btn py-0 btn-info btn-sm">
          Start New Quote
        </button>
      </div>
    </h6>
    <div class="card-body">
      <div v-if="allApplications">
        <DataTable
          :value="allApplications.slice(0, limit)"
          stripedRows
          removableSort
          tableStyle="min-width: 100%"
        >
          <Column
            field="insuredName"
            header="Insured"
            :sortable="true"
            style="width: 50%"
          >
            <template #body="slotProps">
              {{ slotProps.data.insuredName }}
            </template>
          </Column>

          <Column
            field="status"
            header="Status"
            :sortable="true"
            style="width: 35%"
          >
            <template #body="slotProps">
              <span
                class="badge rounded-pill"
                :class="{
                  'status-bg-select': slotProps.data.status === 'created',
                  'status-bg-signatures': [
                    'quoteSelected',
                    'insuredSigned',
                    'brokerSigned',
                  ].includes(slotProps.data.status),
                  'status-bg-pending': slotProps.data.status === 'completed',
                  'status-bg-activated': slotProps.data.status === 'activated',
                  'status-bg-late': slotProps.data.status === 'latePayment',
                  'status-bg-intent':
                    slotProps.data.status === 'intentToCancel',
                  'status-bg-cancelled': slotProps.data.status === 'cancelled',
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
