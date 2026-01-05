<script setup>
import router from "@/router";
import ApplicationsSearch from "@/components/Applications/ApplicationsSearch.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, ref, nextTick } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import { formatCurrency } from '../../utils/format';
import GenericLoader from "../Loaders/GenericLoader.vue";
import { APPLICATIONS_PAGE_SIZE } from "@/constants/app";

// Loading Stores
const applicationStore = useApplicationStore();
// Get Applications
const allApplications = computed(() => applicationStore.getAllApplicationsData || []);
const activeFilters = ref({});
const loading = ref(true);
const limit = ref(APPLICATIONS_PAGE_SIZE);
const includeVoided = ref(false);
const filter = ref({});
const isLoadingFilterStatus = computed(() => applicationStore.getIsLoadingFilterStatus);
const isLoadingMore = ref(false);


// Update includeVoided from child component
const handleUpdateIncludeVoided = (value) => {
  includeVoided.value = value;
};

// Load more and Increase Limit by 25
const handleIncreaseLimit = async () => {
  const offset = allApplications.value.length;  
  const limitToLoad = APPLICATIONS_PAGE_SIZE;
  isLoadingMore.value = true;

  try {
    await applicationStore.getApplicationsPortal(offset, applicationStore.lastUsedFilters || {}, limitToLoad, true, false, false);
    limit.value += limitToLoad;

    await nextTick();
    const container = document.querySelector('.card-body');
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  } finally {
    isLoadingMore.value = false;
  }
};

// When Clicking New Quote
const handleNewQuote = () => {
  router.push({ name: "applicationcreate" });
};

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteAccepted: "Waiting for Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  canceled: "Canceled for NonPayment",
  voided: "Voided",
  completed: "Completed",
  flat_cancelled: "Flat Cancelled"
}));

const handleViewDetails = async (applicationUid) => {
  await nextTick();
  router.push({
    name: "applicationdetails",
    params: { uid: applicationUid },
  });
};

const lobNames = LOBs.reduce((acc, lob) => {
  acc[lob.lobUid] = lob.lobName;
  return acc;
}, {});

const carrierNames = Carriers.reduce((acc, carrier) => {
  acc[carrier.carrier_uid] = carrier.carrier_name;
  return acc;
}, {});

// When loading methods to Run :
onBeforeMount(async () => {
  try {      
      await applicationStore.getApplicationsPortal(0, {}, APPLICATIONS_PAGE_SIZE, true, true, false)
  } finally {
    loading.value = false;
  }
});

// It determines which applications should be displayed based on wheter the user has chosen to include voided.
const visibleApplications = computed(() =>
  includeVoided.value 
    ? allApplications.value
    : allApplications.value.filter(app => app.status !== 'voided')
);

// Calculates how many applications are currently loaded and visible, respecting the pagination limit.
const totalLoaded = computed(() => visibleApplications.value.slice(0, limit.value).length);

// Updates the filters used to fetch application data and reload the data accordingly.
const handleUpdateFilters = async (newFilters) => {
  activeFilters.value = newFilters;
  limit.value = APPLICATIONS_PAGE_SIZE;
  loading.value = true;

  try {      
      await applicationStore.getApplicationsPortal(0, newFilters, APPLICATIONS_PAGE_SIZE, true, false, true)
  } finally {
    loading.value = false;
  }
};

// Updates the values of the limit varibale with a new value
const handleUpdateLimit = (newLimit) => {
  limit.value = newLimit;  
};

</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h5 class="card-header">
      <div class="float-start">Applications</div>
     <!-- <div class="float-end">
        <button @click="handleNewQuote" class="btn btn-info btn-sm">
          Start New Quote
        </button>
      </div>-->
    </h5>
    <div class="card-body">
      <ApplicationsSearch 
        :status-text="statusText" 
        :include-voided="includeVoided"
        @updateIncludeVoided="handleUpdateIncludeVoided"
        @updateFilters="handleUpdateFilters"
        @updateLimit="handleUpdateLimit"
      />

      <div v-if="loading || isLoadingFilterStatus">
        <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
      </div>

      <div v-else-if="allApplications && allApplications.length > 0">
        <DataTable 
          :value="(visibleApplications.slice(0, limit))" 
          stripedRows 
          removableSort 
          tableStyle="min-width: 100%">
          <Column field="insuredName" header="Insured" :sortable="true" style="width: 25%">
            <template #body="slotProps">
              {{ slotProps.data.insuredName }}
            </template>
          </Column>
          <Column field="policyLobs" header="Policy Type" :sortable="true" style="width: 25%">
            <template #body="slotProps">
              <ul class="detail-list">
                <li v-for="(lob, index) in slotProps.data.policyLobs.split(', ')" :key="index">
                  {{ lobNames[lob] || 'Unknown LOB' }}
                </li>
              </ul>
            </template>
          </Column>
          <Column field="premium" header="Premium" :sortable="true" style="width: 25%">
            <template #body="slotProps">
              <ul class="detail-list">
                <li>
                  {{
                    slotProps.data.premium !== undefined ? `${formatCurrency(slotProps.data.premium)}`
                      : 'No Premium Available'
                  }}
                </li>
              </ul>
            </template>
          </Column>

          <Column field="Agent Email" header="Agent Email" :sortable="true" style="width: 25%">
            <template #body="slotProps">
              <ul class="detail-list">
                <li>
                  {{ slotProps.data.brokerEmail || 'No Broker Email Available' }}
                </li>
              </ul>
            </template>
          </Column>
          <Column field="status" header="Status" :sortable="true" style="width: 25%">
            <template #body="slotProps">
              <span class="badge rounded-pill" :class="{
          'status-bg-select': slotProps.data.status === 'created',
          'status-bg-signatures': slotProps.data.status === 'quoteAccepted',
          'status-bg-pending': slotProps.data.status === 'pendingApproval',
          'status-bg-activated': slotProps.data.status === 'activated',
          'status-bg-late': slotProps.data.status === 'latePayment',
          'status-bg-intent': slotProps.data.status === 'intentToCancel',
          'status-bg-cancelled': slotProps.data.status === 'canceled',
          'status-bg-voided': slotProps.data.status === 'voided',
          'status-bg-completed': slotProps.data.status === 'completed',
          'status-bg-flat_cancelled': slotProps.data.status === 'flat_cancelled',
        }">{{ statusText[slotProps.data.status] }}</span>
            </template>
          </Column>
          <Column>
            <template #body="slotProps">
              <button @click="handleViewDetails(slotProps.data.uid)" class="btn btn-link btn-sm">
                View&nbsp;Details
              </button>
            </template>
          </Column>
        </DataTable>

        <!-- Show more applications if limit is less than applications length-->
        <div v-if="allApplications.length < applicationStore.totalApplications">
          <button class="btn btn-link w-100" @click="handleIncreaseLimit()" :disabled="isLoadingMore">
            <span v-if="!isLoadingMore">Load more..</span>
            <span v-else>
              <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Loading...
            </span>
          </button>
        </div>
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
</style>
