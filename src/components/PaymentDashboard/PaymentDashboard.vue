<script setup>
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import { findLOB, findCarrier } from "@/utils/arraySortFind"
import { ref, onBeforeMount, computed, watch } from "vue";
import { formatCurrency } from "@/utils/format";
import { useRoute } from "vue-router";
import PaymentDetail from "@/components/PaymentDashboard/PaymentDetails.vue";

// Loading Stores
const paymentRequestStore = usePaymentRequestStore();

// load route data
const route = useRoute();

// Get application Payment data
const paymentRequestData = computed(() => paymentRequestStore.getPaymentRequestDetailsData);

const showPaymentDetail = ref(true);
const makePayment = ref(true);

// This function will be used to navigate to payments page
const handleMakePayment = () => {
  showPaymentDetail.value = !showPaymentDetail.value;
  makePayment.value = !makePayment.value; 
};

onBeforeMount(() => {
  const loadPaymentData = async () => {
    // get uid from param and load application data
    await paymentRequestStore.getPaymentRequest(route.params.uid);
    if (paymentRequestData.value.payee.paymentType === 'OutBound') {
      makePayment.value = false;
    }
    if (paymentRequestData.value.status === 'completed') {
      showPaymentDetail.value = false;
    }
    console.log("makePayment", makePayment.value);
  };
  loadPaymentData();
});
</script>

<template>
  <MainLoading v-if="!paymentRequestData && paymentRequestData != false" />
  <div v-else>

    <!-- loan details -->
    <div class="card mt-4 mb-2 boxShadow cardPavo">
      <h5 class="card-header">
        <div class="float-start mt-1">Payment Overview</div>
      </h5>

      <div class="card-body py-4">
        <div class="row">
          <!-- Payment Details section -->
          <div class="col-lg-4 flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Payment Details</h5>
                <div class="card-body py-4 d-flex justify-content-center align-items-center card-table">
                  <div class="text-center" v-if="paymentRequestData.status === 'created'">
                    <div v-if="makePayment" class="mb-3 heading">
                      Amount Due
                    </div>
                    <div v-else class="mb-3 heading">
                      Amount for Credit
                    </div>
                    <h2>{{ formatCurrency(paymentRequestData.accountDetails.paymentAmount) }}</h2>
                    <p v-if="makePayment"><b>Due Date: {{ paymentRequestData.accountDetails.dueDate }}</b></p>
                  </div>
                  <div class="text-center"
                    v-else-if="paymentRequestData.status === 'completed'">
                    <h2>{{ formatCurrency(paymentRequestData.accountDetails.paymentAmount) }}</h2>
                    <h5 class="mb-3 mt-4">You are all set!</h5>
                    <p v-if="paymentRequestData.payee.paymentType === 'InBound'" class="mb-3">
                      We have received your payment. 
                    </p>
                    <p v-else-if="paymentRequestData.payee.paymentType === 'OutBound'"> 
                      We have received your account details. <br>  The payment will be processed shortly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Payee Info -->
          <div class="col-lg-4 flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Payee Info</h5>
                <ul class="list-unstyled">
                  <li>
                    <strong>Payment Type:</strong>
                    {{ paymentRequestData.payee.paymentType }}
                  </li>
                  <li>
                    <strong>Category:</strong>
                    {{ paymentRequestData.payee.category }}
                  </li>
                  <li>
                    <strong>Transaction:</strong>
                    {{ paymentRequestData.payee.transaction }}
                  </li>
                  <li>
                    <strong>Transaction Type:</strong>
                    {{ paymentRequestData.payee.transactionType }}
                  </li>
                  <li>
                    <strong>Company Name:</strong>
                    {{ paymentRequestData.payee.companyName }}
                  </li>
                  <li>
                    <strong>Contact Name:</strong>
                    {{ paymentRequestData.payee.contactName }}
                  </li>
                  <li>
                    <strong>Contact Email:</strong>
                    {{ paymentRequestData.payee.contactEmail }}
                  </li>
                  <li>
                    <strong>Phone Number:</strong>
                    {{ paymentRequestData.payee.phoneNumber }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Policy Holder Info -->
          <div class="col-lg-4 d-flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Policy Holder Info</h5>
                <ul class="list-unstyled">
                  <li>
                    <strong>Policy Number:</strong>
                    {{ paymentRequestData.policyHolder.policyNumber }}
                  </li>
                  <li>
                    <strong>Effective Date:</strong>
                    {{ paymentRequestData.policyHolder.effectiveDate }}
                  </li>
                  <li>
                    <strong>Carrier:</strong>
                    {{ findCarrier(Carriers, paymentRequestData.policyHolder.carrierName) }}
                  </li>
                  <li>
                    <strong>Coverage Type:</strong>
                    {{ findLOB(LOBs, paymentRequestData.policyHolder.coverageType) }}
                  </li>
                  <li>
                    <strong>Insured Name:</strong>
                    {{ paymentRequestData.policyHolder.insuredName }}
                  </li>
                  <li>
                    <strong>Email:</strong>
                    {{ paymentRequestData.policyHolder.email }}
                  </li>
                  <li>
                    <strong>Address:</strong>
                    {{ paymentRequestData.policyHolder.address }}
                  </li>
                  <li>
                    <strong>City:</strong>
                    {{ paymentRequestData.policyHolder.city }}
                  </li>
                  <li>
                    <strong>State:</strong>
                    {{ paymentRequestData.policyHolder.state }}
                  </li>
                  <li>
                    <strong>Zip Code:</strong>
                    {{ paymentRequestData.policyHolder.zip }}
                  </li>
                </ul>
                
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    

    <PaymentDetail v-if="showPaymentDetail"  :makePayment="makePayment" :usePaymentLoader="true"/>

  </div>
</template>

<style scoped>
table thead th {
  font-size: 13px;
  font-weight: 500;
  color: #006269 !important;
}

.card-table {
  height: 212px;
}

.card-table table thead th {
  color: black !important;
  font-weight: 700;
}

.table-container {
  max-height: 175px;
  overflow-y: auto;
  overflow-x: auto;
}
.heading{
  font-size: large;
}
</style>
