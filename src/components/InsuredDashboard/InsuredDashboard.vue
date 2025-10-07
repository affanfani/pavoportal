<script setup>
import { useInsuredStore } from "@/stores/insuredStore";
import { useApplicationStore } from "@/stores/applicationStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import LOBs from "@/assets/json/lob.json";
import { findLOB } from "@/utils/arraySortFind"
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import input1 from "@/assets/img/input1.png";
import siuprem from "@/assets/img/siuprem.png";
import firstlink from "@/assets/img/firstlink.png";
import { ref, onMounted, computed, watch, nextTick } from "vue";
import { formatCurrency } from "@/utils/format";
import { useRoute } from "vue-router";
import PaymentDetail from "@/components/InsuredDashboard/PaymentDetails.vue";
import PaymentAmountDue from "@/components/InsuredDashboard/PaymentAmountDue.vue"
import PaymentSign from "@/components/InsuredDashboard/PaymentSign.vue";
import InsuredDashboardFiles from "./InsuredDashboardFiles.vue";

// Loading Stores
const insuredStore = useInsuredStore();
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();
const appUid = route.params.uid;
// Get application Payment data
const paymentData = computed(() => insuredStore.getApplicationPaymentData);
const customPaymentData = computed(() => insuredStore.getApplicationCustomPaymentData);

// policies non endorsements
const policiesNonEndorsement = computed(() => {
  return paymentData.value.policies.filter(
    (policy) => !policy.isEndorsement
  );
});

const showPaymentDetail = ref(false);
const showPaymentSign = ref(false);
const showFiles = ref(false);
const makePayment = ref(false);
const setupAutoPay = ref(false);
const paidBy = ref(null);
const pfaRead =ref(false);
const showPFAModal = ref(false);
const canAcknowledge = ref(false);
const pdfContainer = ref(null);

const openPFAModal = async () => {
  showPFAModal.value = true;
  await nextTick();
  if (pdfContainer.value) {
    pdfContainer.value.innerHTML = ""; 

    const embed = document.createElement("embed");
    embed.src = paymentData.value.pfa_original_url; 
    embed.type = "application/pdf";
    embed.width = "100%";
    embed.height = "600px"; 
    embed.style.border = "none";

    pdfContainer.value.appendChild(embed);
  } else {
    console.error("PDF container not found!");
  }
  setTimeout(() => {
    canAcknowledge.value = true;
  }, 5000);
};

// Function for "I have read this agreement" button
const acknowledgePFA = () => {
  pfaRead.value = true;
  showPFAModal.value = false;
};

const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
};

// This function will be used to navigate to payments page
const handleMakePayment = () => {
  
  showPaymentDetail.value = !showPaymentDetail.value;
  if (setupAutoPay.value) {
    setupAutoPay.value = false;
  }
  else {
    makePayment.value = !makePayment.value;
  }
};

const handleSetupAutoPay = () => {
  showPaymentDetail.value = !showPaymentDetail.value;
  if (makePayment.value) {
    makePayment.value = false;
  }
  else {
    setupAutoPay.value = !setupAutoPay.value;
  }
};

// Get Image URL based on provider short name
const getImageUrl = (providerShortName) => {
  switch (providerShortName) {
    case "capital":
      return capital;
    case "stetson":
      return stetson;
    case "agile":
      return agile;
    case "input1":
      return input1;
    case "siuprem":
      return siuprem;
    case "FIRSTLink":
      return firstlink;
    default:
      return "";
  }
};

onMounted(async () => {
  console.log('Route UID:', route.params.uid);
  await insuredStore.getPaymentdata(route.params.uid);
  
  if (
    paymentData.value &&
    paymentData.value.pfa_signed === false &&
    //paymentData.value.status !== "quoteAccepted" &&
    paymentData.value.payment_details.current_amount_due_type != "down_payment"
  ) {
    showPaymentSign.value = true;
  }

  if (route.params.uid === 'app_2n6zLO7Lu50EIj40hG1Bkc7JjM8') {
    paymentData.value.payment_histories.push({
      created_at: new Date("11/04/2024"),
      payment_type: "down_payment",
      payment_amount: 11750.59,
      status: "Declined"
    });
  }

  if (route.params.uid === 'app_2oFtM95NCkadsS1U70XoPeHMOKm') {
    paymentData.value.payment_histories.push({
      created_at: new Date("11/07/2024"),
      payment_type: "down_payment",
      payment_amount: 2777.18,
      status: "Refunded"
    });
  }

  if (route.params.uid === 'app_2v5pU9FWNZJ54Jb5RoCCY8IIjFz') {
    paymentData.value.payment_histories.push({
      created_at: new Date("04/02/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
    paymentData.value.payment_histories.push({
      created_at: new Date("04/02/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
    paymentData.value.payment_histories.push({
      created_at: new Date("04/03/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
  }

  if (route.params.uid === 'app_2sj5cE1dWbHRphNXkpAyeHKwNaw') {
    paymentData.value.payment_histories.push({
      created_at: new Date("03/12/2025"),
      payment_type: "Monthly Payment",
      payment_amount: 61.85,
      status: "Declined"
    });
    paymentData.value.payment_histories.push({
      created_at: new Date("03/19/2025"),
      payment_type: "Monthly Payment",
      payment_amount: 61.85,
      status: "Declined"
    });
  }  
});
watch(
  paymentData,
  async (newValue) => {
    paidBy.value = newValue.insured.contact.email;    
  }
);
</script>

<template>
  <MainLoading v-if="!paymentData && paymentData != false" />
  <div v-else>

    <!-- Header Section  -->
    <div class="row mt-4">
      <div class="col-lg-3 d-flex flex-column align-items-center text-center">
        <div v-if="paymentData.agency.logo_url">
          <img :src="paymentData.agency.logo_url" alt="Agency Logo" class="logo-img" />
          <h6 class="mt-1"><b>{{ paymentData.agency.name }}</b></h6>
        </div>
        <!-- <div class="d-flex align-item-center" > -->
          <h3 v-else>{{ paymentData.agency.name }}</h3>
        <!-- </div> -->
      </div>
      <div class="col-lg-3 d-flex">
        <p>
          {{ paymentData.agency.address1 }},<br />
          {{ paymentData.agency.city }},
          {{ paymentData.agency.state }}
          {{ paymentData.agency.zip }}
        </p>
      </div>
      <div class="col-lg-3 d-flex">
        <p>
          {{ paymentData.agency.name }}<br />
          {{ paymentData.agency.email }}
        </p>
      </div>
      <div class="col-lg-3 d-flex justify-content-lg-end justify-content-center">
        <img :src="getImageUrl(paymentData.provider)" alt="Provider Logo" class="logo-img" />
      </div>

    </div>

    <!-- loan details -->
    <div class="card mt-4 mb-2 boxShadow cardPavo">
      <h5 class="card-header">
        <div class="float-start mt-1">Loan Details</div>
        <div class="float-end">
          <button @click="handleDownloadQuote(paymentData.pfa_original_url)" type="button" class="btn btn-info me-2">
            View Finance Agreement
          </button>
        </div>
      </h5>

      <div class="card-body py-4">
        <div class="row">
          <!-- Insured Info -->
          <div class="col-lg-4 d-flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Insured Info</h5>
                <h6 class="card-subtitle mb-2 text-body-secondary">
                  {{ paymentData.insured.name }}
                </h6>
                <p class="card-text">
                  {{ paymentData.insured.addresses.mailing.address1 }}<br />
                  {{ paymentData.insured.addresses.mailing.city }},
                  {{ paymentData.insured.addresses.mailing.state }}
                  {{ paymentData.insured.addresses.mailing.zip }}
                  <br /><br />
                </p>
                <p>
                  {{ paymentData.insured.contact.email }}
                </p>
              </div>
            </div>
          </div>

          <!-- Policy Info -->
          <div class="col-lg-4 d-flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Policy Info</h5>
                <table class="table">
                  <thead>
                    <tr>
                      <th scope="col">Effective Date</th>
                      <th scope="col">Coverage</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr v-for="policy in policiesNonEndorsement" :key="policy.uid">
                      <td>{{new Date(policy.effectiveDate).toLocaleDateString("en-US", { timeZone: "UTC" })}} </td>
                      <td>{{ findLOB(LOBs, policy.lobUid) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Financing Info -->
          <div class="col-lg-4 d-flex">
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h5 class="card-title subTitle">Financing Info</h5>
                <ul class="list-unstyled">
                  <li>
                    Insured :
                    {{ paymentData.insured.name }}
                  </li>
                  <li>
                    Amount financed :
                    {{
                    formatCurrency(paymentData.payment_details.financing_details.amount_financed)
                    }}
                  </li>
                  <li>
                    Down Payment :
                    {{ formatCurrency(paymentData.payment_details.financing_details.down_payment) }}
                  </li>
                  <li>
                    Number of Payments :
                    {{ paymentData.payment_details.financing_details.number_of_payments }}
                  </li>
                  <li>
                    Monthly Payment :
                    {{
                    formatCurrency(paymentData.payment_details.financing_details.monthly_payment)
                    }}
                  </li>
                </ul>
                <h6 v-if="paymentData.status === 'quoteAccepted'" class="card-subtitle mb-2 text-body-secondary">
                  <small><i>* Does not include endorsements</i></small>
                </h6>

              </div>
            </div>
          </div>

          <div class="row">
            <div class="col-lg-3 d-flex">
              <div v-if="paymentData.payment_details.current_amount_due_type === 'down_payment' && !pfaRead && paymentData.provider === 'FIRSTLink'" >
                <p class="mt-2 text-danger">
                  Please review your PFA before continuing with Down Payment
                </p>
                <button @click="openPFAModal" type="button" class="btn btn-info me-2">
                  View Finance Agreement
                </button>
              </div>
              <div v-else class="card my-2 flex-fill">
                <PaymentAmountDue :handleMakePayment="handleMakePayment" :handleSetupAutoPay="handleSetupAutoPay" :showPaymentSign="showPaymentSign"/>
              </div>  
            </div>

            <div class="col-lg-9 d-flex">
              <div
                class="card my-2   mb-2 cardPavo flex-fill">
                <div class="cardbody">
                  <div class="row align-items-center">
                    <div class="d-flex justify-content-between w-100">
                      <h6 class="subTitle mt-3 ms-3 mb-0">Payment History</h6>
                    </div>
                  </div>

                  <div class="card-body card-table">
                    <div v-if="paymentData.payment_histories?.length === 0">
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
                              v-for="payment_history in paymentData.payment_histories"
                              :key="payment_history?.uid"
                            >
                              <td>
                                {{new Date(payment_history?.created_at).toLocaleDateString("en-US", { timeZone: "UTC" })}}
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
                              <td>{{ (payment_history.status) ? payment_history.status : 'processed' }}</td>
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
        </div>
      </div>
    </div>

    <PaymentDetail v-if="showPaymentDetail" :makePayment="makePayment" :setupAutoPay="setupAutoPay"
      :usePaymentLoader="true" :paidBy="paidBy" />
      <PaymentSign v-if="showPaymentSign" />
    
    <!-- Files details --> 
    <InsuredDashboardFiles :appUid="appUid"/>  
  </div>

   <!-- PFA Modal -->
  <div v-if="showPFAModal" class="modal fade show d-block" tabindex="-1" role="dialog">
    <div class="modal-dialog modal-xl" role="document">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Finance Agreement</h5>
          <button type="button" class="btn-close" @click="showPFAModal = false"></button>
        </div>

        <div class="modal-body" style="height:80vh; overflow:auto;">
          <div ref="pdfContainer" class="pdf-container" style="width:100%; min-height:600px;"></div>
        </div>
        
        <div class="modal-footer">
          <button
            class="btn btn-success"
            :disabled="!canAcknowledge"
            @click="acknowledgePFA"
          >
            I have read this agreement
          </button>
        </div>

      </div>
    </div>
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

.heading {
  font-size: large;
}

.logo-img {
  max-width: 75%;
  max-height: 75%;
  display: block;
}

.pdf-container embed {
  display: block;
  margin: 0 auto;
}
</style>