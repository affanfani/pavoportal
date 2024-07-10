<script setup>
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { computed, ref } from "vue";

// Status Text depending on status
const statusText = computed(() => ({
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel"
}));

const totalByStatus = ref([
  {
    total: 100,
    status: 'activated' 
  },
  {
    total: 20,
    status: 'latePayment' 
  },
  {
    total: 30,
    status: 'intentToCancel'
  },
]);
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Total Applications By Status</div>
    </h6>
    <div class="card-body">
      <DataTable :value="totalByStatus" removableSort>
        <Column
          field="total"
          header="Total"
          sortable
          style="width: 70%"
        ></Column>
        <Column
          field="status"
          header="Status"
          sortable
          style="width: 30%"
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
      </DataTable>
    </div>
  </div>
</template>
