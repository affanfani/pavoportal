<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { useLedgerStore } from "@/stores/ledgerStore";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import GenericLoader from "../Loaders/GenericLoader.vue";
import { downloadSheet } from "@/utils/sheetMap";

const ledgerStore = useLedgerStore();
const loading = ref(true);
const limit = ref(25);
const searchTerm = ref("");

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

  const filteredData = data.filter(entry => entry.payment_type !== "recurring_scheduled");

  return filteredData.map((entry) => ({
    insuredName: entry.insured_name,
    policyType: entry.coverage_type,
    account: entry.application_id,
    debit: formatCurrency(entry.total),
    paymentType: entry.payment_type,
    date: entry.payment_date ? entry.payment_date.split("T")[0] : "",  
    status: entry.status, 
  }));
});

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

// Filtered ledgers based on search term
const filteredLedgers = computed(() => {
  let ledgers = allLedgers.value;

  // Apply the search filter based on the insuredName field
  if (searchTerm.value) {
    ledgers = ledgers.filter((ledger) =>
      ledger.insuredName.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  return ledgers;
});

// Handle exporting the data
const handleExport = () => {
  downloadSheet(ledgerData.value);
};

const handleIncreaseLimit = () => {
  limit.value += 25;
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
        <div class="col-md-12">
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
      </div>

      <div v-if="loading">
        <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
      </div>

      <div v-else-if="filteredLedgers && filteredLedgers.length > 0">
        <DataTable
          :value="filteredLedgers.slice(0, limit)"
          stripedRows
          removableSort
          tableStyle="min-width: 100%"
        >
          <Column
            field="insuredName"
            header="Insured"
            :sortable="true"
            style="width: 20%"
          />
          <Column
            field="policyType"
            header="Policy Type"
            :sortable="true"
            style="width: 20%"
          />
          <Column
            field="debit"
            header="Account Debit"
            :sortable="true"
            style="width: 15%"
          />
          <Column
            field="paymentType"
            header="Payment Type"
            :sortable="true"
            style="width: 15%"
          />
          <Column
            field="date"
            header="Date"
            :sortable="true"
            style="width: 15%"
          />
          <Column
            field="status"
            header="Status"
            :sortable="true"
            style="width: 15%"
          />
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
</style>
