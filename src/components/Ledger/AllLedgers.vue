<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { useLedgerStore } from "@/stores/ledgerStore";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import GenericLoader from "../Loaders/GenericLoader.vue";
import { downloadSheet } from "@/utils/sheetMap";
import Calendar from "primevue/calendar";
import { useRouter } from "vue-router";

const ledgerStore = useLedgerStore();
const router = useRouter();
const loading = ref(true);
const limit = ref(25);
const searchTerm = ref("");
const dateRange = ref(null);
const tempDateRange = ref(null);
const calendarRef = ref(null);

const ledgerData = ref([]);

onBeforeMount(async () => {
  const data = await ledgerStore.fetchLedgerData();
  ledgerData.value = data;
  loading.value = false;
});

// Transform ledger data into the required format
const allLedgers = computed(() => {
  const data = ledgerStore.ledgerData;

  if (!data) return [];

  return data
    .filter(entry => entry.payment_type !== "recurring_scheduled")
    .map(({ 
      insured_name: insuredName, 
      coverage_type: policyType, 
      application_id: account, 
      total, 
      payment_type: paymentType, 
      payment_date, 
      status, 
      ...rest 
    }) => {
      let dateObj = null;
      if (entry.payment_date) {
        const [year, month, day] = entry.payment_date.split("T")[0].split("-");
        dateObj = new Date(Number(year), Number(month) - 1, Number(day));
      }

      return {
        ...entry, //retaining orignal data so that it maps correctly after filtration
        insuredName: entry.insured_name,
        policyType: entry.coverage_type,
        account: entry.application_id,
        debit: formatCurrency(entry.total),
        paymentType: entry.payment_type,
        date: entry.payment_date ? new Date(entry.payment_date).toLocaleDateString("en-US") : "",
        paymentDateObj: dateObj,
      };
    });
});

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

// Filtered ledgers based on search term and date range
const filteredLedgers = computed(() => {
  let ledgers = allLedgers.value;

  // Apply the search filter based on the insuredName field
  if (searchTerm.value) {
    ledgers = ledgers.filter((ledger) =>
      ledger.insuredName.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  // Apply date range filter if it's set
  if (dateRange.value && dateRange.value[0] && dateRange.value[1]) {
    const startDate = new Date(dateRange.value[0]);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(dateRange.value[1]);
    endDate.setHours(23, 59, 59, 999);
    
    ledgers = ledgers.filter((ledger) => {
      if (!ledger.paymentDateObj) return false;
      return ledger.paymentDateObj >= startDate && ledger.paymentDateObj <= endDate;
    });
  }
  

  return ledgers;
});

// Handle exporting the data
const handleExport = () => {
  downloadSheet(filteredLedgers.value);
};

const handleIncreaseLimit = () => {
  limit.value += 25;
};

// Reset filters
const resetFilters = () => {
  searchTerm.value = "";
  dateRange.value = null;
  tempDateRange.value = null;
};

// Apply and cancel date selection
const applyDateSelection = () => {
  dateRange.value = tempDateRange.value;
  if (calendarRef.value) {
    calendarRef.value.overlayVisible = false; // Close the calendar
  }
};

const cancelDateSelection = () => {
  tempDateRange.value = null; // Clear the temporary date range
  dateRange.value = null; // Clear the selected date range
  if (calendarRef.value) {
    calendarRef.value.overlayVisible = false; // Close the calendar
  }
};

// handle view details button
const handleViewDetails = (applicationUid) => {
  router.push({
    name: "applicationdetails",
    params: { uid: applicationUid },
  });
};
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h5 class="card-header">
      <div class="float-start">Ledgers</div>
      <div class="float-end">
        <button @click="handleExport" class="btn btn-info btn-sm">
          Export
        </button>
      </div>
    </h5>
    <div class="card-body">
      <div class="row mt-2">
        <div class="col-12 col-md-6">
          <input
            class="form-control mb-4"
            @input="filteredLedgers()"
            type="text"
            v-model="searchTerm"
            placeholder="Search Insured..."
          />
        </div>
        <!--<div class="col-md-4">
          <select class="form-select" disabled>
            <option value="approved">Approved</option>
          </select>
        </div>-->
        <div class="col-12 col-md-6 " >
          <div class="mb-4 w-100 ">
            <Calendar 
              ref="calendarRef"
              v-model="tempDateRange" 
              selectionMode="range" 
              :showButtonBar="false"
              placeholder="Search by Date Range"
                class="w-100 cursor-pointer custom-calendar "
              dateFormat="mm/dd/yy"
              :manualInput="false"
              :numberOfMonths="1" 
            >
              <template #footer>
                <div class="p-datepicker-buttonbar d-flex justify-content-end align-items-center   p-2 pt-3 pb-0 border-top">
                  <button 
                    type="button" 
                    class="btn btn-sm me-2 text-white bg-secondary"
                    @click="cancelDateSelection"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    class="btn btn-sm bg-pavogreen text-white apply-button "
                    @click="applyDateSelection"
                  >
                    Apply
                  </button>
                </div>
              </template>
            </Calendar>
          </div>
        </div>
        <!-- <div class="col-12 col-md-2">
          <button @click="resetFilters" class="btn btn-secondary btn-sm mt-4 w-100">
            Reset Filters
          </button>
        </div> -->
      </div>

      <div v-if="dateRange && dateRange[0] && dateRange[1]" class="mb-3">
        <div class="date-filter-indicator p-2 bg-light rounded">
          <span class="fw-bold">Date Filter: </span>
          {{ new Date(dateRange[0]).toLocaleDateString("en-US") }} - 
          {{ new Date(dateRange[1]).toLocaleDateString("en-US") }}
          <button 
            @click="cancelDateSelection"
            class="btn btn-sm btn-link float-end p-0"
            title="Clear date filter"
          >
            <i class="bi bi-x-circle" ></i> Clear
          </button>
        </div>
      </div>

      <div v-if="loading">
        <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
      </div>

      <div v-else-if="filteredLedgers && filteredLedgers.length > 0">
        <DataTable :value="filteredLedgers.slice(0, limit)" stripedRows removableSort tableStyle="min-width: 100%">
          <Column field="insuredName" header="Insured" :sortable="true" style="width: 20%" />
          <Column field="policyType" header="Policy Type" :sortable="true" style="width: 20%" />
          <Column field="debit" header="Account Debit" :sortable="true" style="width: 15%" />
          <Column field="paymentType" header="Payment Type" :sortable="true" style="width: 15%" />
          <Column field="date" header="Date" :sortable="true" style="width: 15%" />
          <Column field="status" header="Status" :sortable="true" style="width: 15%" />
          <Column>
            <template #body="slotProps">
              <button @click="handleViewDetails(slotProps.data.account)" class="btn btn-link btn-sm">
                View&nbsp;Details
              </button>
            </template>
          </Column>
        </DataTable>

        <div v-if="filteredLedgers.length > limit">
          <button class="btn btn-link w-100" @click="handleIncreaseLimit()">
            Load more..
          </button>
        </div>
      </div>

      <div class="text-center" v-else>
        <h5>No Ledgers Yet</h5>
        <p class="mt-4">
          Welcome to your Pavo Broker Portal.<br /><br />Here you will see an
          overview of all your ledgers. <br />Ready to get started? Export your
          data now.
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


:deep(.p-calendar) {
  width: 100%;
}

:deep(.p-calendar .p-inputtext) {
  width: 100%;
}

.date-filter-indicator {
  font-size: 0.9rem;
  color: #495057;
  border-left: 3px solid #006269;
}

:deep(.p-calendar) {
  cursor: pointer 
}

:deep(.custom-calendar .p-inputtext) {
  cursor: pointer; 
  padding: .375rem .75rem;
  border-radius: var(--bs-border-radius);
  box-shadow: none ;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5;
}

:deep(.custom-calendar .p-inputtext:focus) {
  box-shadow: none ;
  border: var(--bs-border-width) solid var(--bs-border-color);
}

:deep(.custom-calendar .p-inputtext:hover) {
  box-shadow: none ;
  border: var(--bs-border-width) solid var(--bs-border-color);
}

:deep(.apply-button:hover) {
  background-color:#006269 ; 
  color: white ; 
}

</style>
