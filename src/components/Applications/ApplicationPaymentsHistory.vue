<script setup>
import { onMounted, ref, computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useInsuredStore } from "@/stores/insuredStore";
import { useLedgerStore } from "../../stores/ledgerStore";
import { useApplicationStore } from "@/stores/applicationStore";

import { formatCurrency } from "@/utils/format";
import { downloadSheet } from "@/utils/sheetMap";
import GenericLoader from "../Loaders/GenericLoader.vue";

// Loading Stores
const authStore = useAuthStore();
const insuredStore = useInsuredStore();
const applicationStore = useApplicationStore();

const props = defineProps(["appUid"]);
const paymentHistory = ref(null);
const loadingPayments = ref(true);

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

const downloadExcelSheet = async () => { console.log('The function downloadExcelSheet');
  const ledgerStore = useLedgerStore();
  const data = await ledgerStore.fetchLedgerData(applicationData.value.uid);
  // Call downloadSheet with the ledger data
  downloadSheet(data);
};

onMounted(async () => {
  if (props.appUid) {
    loadingPayments.value = true;
    await insuredStore.getPaymentHistory(props.appUid);
    paymentHistory.value = insuredStore.getPaymentHistoryData;
    
    if (props.appUid === 'app_2n6zLO7Lu50EIj40hG1Bkc7JjM8') {
      paymentHistory.value.push({
        created_at: new Date("11/04/2024"),
        payment_type: "down_payment",
        payment_amount: 11750.59,
        status: "Declined"
      });
    }
    
    if (props.appUid === 'app_2oFtM95NCkadsS1U70XoPeHMOKm') {
      paymentHistory.value.push({
        created_at: new Date("11/07/2024"),
        payment_type: "down_payment",
        payment_amount: 2777.18,
        status: "Refunded"
      });
    }

    if (props.appUid === 'app_2v5pU9FWNZJ54Jb5RoCCY8IIjFz') {
      paymentHistory.value.push({
        created_at: new Date("04/02/2025"),
        payment_type: "down_payment",
        payment_amount: 525.00,
        status: "Declined"
      });
      paymentHistory.value.push({
        created_at: new Date("04/02/2025"),
        payment_type: "down_payment",
        payment_amount: 525.00,
        status: "Declined"
      });
      paymentHistory.value.push({
        created_at: new Date("04/03/2025"),
        payment_type: "down_payment",
        payment_amount: 525.00,
        status: "Declined"
      });
    }

    if (props.appUid === 'app_2sj5cE1dWbHRphNXkpAyeHKwNaw') {
      paymentHistory.value.push({
        created_at: new Date("03/12/2025"),
        payment_type: "Monthly Payment",
        payment_amount: 61.85,
        status: "Declined"
      });
      paymentHistory.value.push({
        created_at: new Date("03/19/2025"),
        payment_type: "Monthly Payment",
        payment_amount: 61.85,
        status: "Declined"
      });
    } 
    
    loadingPayments.value = false;
  }
});
</script>

<template>  
  <!-- Payments History -->
  <div>
    <div class="my-2 mb-2 cardPavo flex-fill">
      <div class="cardbody">
        <div v-if="loadingPayments">
          <GenericLoader loading-text="Loading Payment History ..." />
        </div>

        <div v-else>
          <div class="row align-items-center">
            <div class="d-flex justify-content-between w-100">                
              <h5 class="subTitle mt-3 ms-3 mb-0">Payment History</h5>                
              <h6
                class="mt-3 me-3 mb-0"
                v-if="authStore.isAdmin"
                @click="downloadExcelSheet()"
                style="
                  cursor: pointer;
                  font-size: 14px;
                  text-decoration: underline;
                "
              >
                <img
                  src="/download-icon.png"
                  alt="Download Icon"
                  style="
                    width: 20px;
                    height: 20px;
                    margin-right: 5px;
                    margin-top: -4px;
                  "
                />
                Export Ledger
              </h6>                
            </div>
          </div>

          <div class="card-body card-table">
            <div v-if="paymentHistory?.length === 0">
              No payments have been made yet
            </div>
            <div v-else>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr class="custom-row">
                      <th scope="col">Date</th>
                      <th scope="col">Type</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="payment_history in paymentHistory"
                      :key="payment_history?.uid"
                    >
                      <td>                              
                        {{ new Date(payment_history.created_at + 'Z').toISOString().split("T")[0] }}
                      </td>
                      <td v-if="payment_history.payment_type == 'down_payment'">Down Payment <span
                          v-if="payment_history.endorsement_uid">{{ '(Endorsement)' }}</span></td>
                      <td v-else-if="payment_history.payment_type == 'late_payment'">Late Payment</td>
                      <td v-else>Monthly Payment</td>
                      <td>
                        {{
                          formatCurrency(payment_history?.payment_amount)
                        }}
                      </td>
                      <td>{{ (payment_history.payment_status) ? payment_history.payment_status : 'processed' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div> 
        </div>            
      </div>
    </div>
  </div>
</template>

<style scoped>
.table-container {
  width: 100%;
  max-height: 250px;
  overflow-y: auto;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.table-container table {
  min-width: 600px;
}
</style>
