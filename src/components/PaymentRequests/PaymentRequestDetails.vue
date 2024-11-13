<script setup>
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import { useEmailStore } from "@/stores/emailStore";

import { useAuthStore } from "@/stores/authStore";

import { formatCurrency } from "@/utils/format";

import { computed, ref, watch } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";

// Loading Stores
const authStore = useAuthStore();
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

const handleCopyToClipboard = () => {
  const data = envURL + "/insured/dashboard/" + route.params.uid; // Replace this with the actual data you want to copy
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
        <!-- Insured Info -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Insured Info</h5>
              
            </div>
          </div>
        </div>

        <!-- Policy Info -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Policy Info</h5>

              
            </div>
          </div>
        </div>

        <!-- Financing Info -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <div class="row">
                <div class="d-flex">
                  <h5 class="card-title subTitle mb-0">Financing Info</h5>
                  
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
