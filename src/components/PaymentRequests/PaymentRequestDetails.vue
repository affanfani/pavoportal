<script setup>
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import { useEmailStore } from "@/stores/emailStore";
import { useAuthStore } from "@/stores/authStore";

import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import { findLOB, findCarrier } from "@/utils/arraySortFind"

import { formatCurrency } from "@/utils/format";

import { computed, ref, watch } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";

// Loading Stores
const authStore = useAuthStore();
const emailStore = useEmailStore();
const paymentRequestStore = usePaymentRequestStore();

// load route data
const route = useRoute();

// Get env URL
const envURL = import.meta.env.VITE_PAYMENT_URL;

// Copy Link Text
const copyLinktext = ref("Click to Copy Link");

// Send Email to Insured text
const sendEmailText = ref("Send Email to Insured");

const isSendingEmail = ref(false);

// Get payment data
const paymentRequestData = computed(
  () => paymentRequestStore.getPaymentRequestDetailsData
);

const handleEmailPaymentDashboard = async () => {
  if (isSendingEmail.value) return; // Prevent multiple clicks

  isSendingEmail.value = true;
  sendEmailText.value = "Sending..";
  const emailSent = true;

  if (emailSent) {
    sendEmailText.value = "Email Sent!";
    setTimeout(() => {
      sendEmailText.value = "Resend Email to Insured";
    }, 3000);
  } else {
    sendEmailText.value = "Failed to send email! Try again";
  }
  isSendingEmail.value = false; // Re-enable the button
};

const handleCopyToClipboard = () => {
  const data = envURL + "/payments/dashboard/" + route.params.uid; // Replace this with the actual data you want to copy
  navigator.clipboard.writeText(data).then(
    () => {
      copyLinktext.value = "Link Copied Successfully!";
      // Change the value back after 3 seconds
      setTimeout(() => {
        copyLinktext.value = "Click to copy link";
      }, 3000);
    },
    (err) => {
      console.error("Failed to copy: ", err);
    }
  );
};

const openToEdit = ref(false);

</script>

<template>
  <div class="card mt-5 cardPavo boxShadow" v-if="paymentRequestData">
    <h5 class="card-header">
      <div class="float-start me-2">Payment Details</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Payee Info -->
        <div class="col-lg-4 d-flex">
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

        <!-- Account Details -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Account Details</h5>
              <ul class="list-unstyled">
                <li>
                  <strong>Accounting Number:</strong>
                  {{ paymentRequestData.accountDetails.accountingNumber }}
                </li>
                <li>
                  <strong>Payment Amount:</strong>
                  {{ formatCurrency(paymentRequestData.accountDetails.paymentAmount) }}
                </li>
                <li>
                  <strong>Due Date:</strong>
                  {{ paymentRequestData.accountDetails.dueDate }}
                </li>
                <li>
                  <strong>Memo:</strong>
                  {{ paymentRequestData.accountDetails.memo }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <!-- Payment Details section -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Payment Amount</h5>
              <div class="card-body py-4 d-flex justify-content-center align-items-center card-table">
                <div class="text-center" v-if="paymentRequestData.status === 'created'">
                  <div v-if="paymentRequestData.payee.paymentType === 'InBound'" class="mb-3 heading">
                    Amount Due
                  </div>
                  <div v-else class="mb-3 heading">
                    Amount for Credit
                  </div>
                  <h2>{{ formatCurrency(paymentRequestData.accountDetails.paymentAmount) }}</h2>
                  <p v-if="paymentRequestData.payee.paymentType === 'InBound'"><b>Due Date: {{ paymentRequestData.accountDetails.dueDate }}</b></p>
                </div>
                <div class="text-center"
                  v-else-if="paymentRequestData.status === 'completed'">
                  <h2>{{ formatCurrency(paymentRequestData.accountDetails.paymentAmount) }}</h2>
                  <h5 class="mb-3 mt-4">All set!</h5>
                  <p v-if="paymentRequestData.payee.paymentType === 'InBound'" class="mb-3">
                    We have received the payment. 
                  </p>
                  <p v-else-if="paymentRequestData.payee.paymentType === 'OutBound'"> 
                    We have received the account details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-lg-8 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Payment Link</h5>
              <div class="card-body py-4">
                <div>
                  <p>
                    Click one of the links below so the Policy Holder may 
                    {{
                      paymentRequestData &&
                      paymentRequestData.payee.paymentType === "InBound"
                        ? "complete the payment"
                        : "provide their account details"
                    }}
                  </p>
                </div>
                <div class="d-flex justify-content-start">
                  <button
                    type="button"
                    class="btn btn-primary me-2"
                    @click="handleEmailPaymentDashboard"
                  >
                    <i class="bi bi-send-check-fill"></i> {{ sendEmailText }}
                  </button>

                  <button
                    type="button"
                    class="btn btn-light"
                    @click="handleCopyToClipboard"
                  >
                    <i class="bi bi-link-45deg"></i> {{ copyLinktext }}
                  </button>
                </div>
              </div>
            </div>
          </div>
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

.responsive-image {
  max-width: 30%;
  max-height: 100%;
}

.table-container {
  max-height: 175px;
  overflow-y: auto;
  overflow-x: auto;
}

.card-table {
  max-height: 212px;
}

.card-table table thead th {
  color: black !important;
  font-weight: 700;
}
</style>
