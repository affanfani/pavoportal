<script setup>
import PaymentRequestDetails from "@/components/PaymentRequests/PaymentRequestDetails.vue";
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import { onBeforeMount } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const paymentRequestStore = usePaymentRequestStore();

// load route data
const route = useRoute();

onBeforeMount(async () => {
  // reset the payment details
  paymentRequestStore.resetPaymentRequestDetailsData();

  // get uid from param and load payment data
  paymentRequestStore.getPaymentRequest(route.params.uid);
});
</script>

<template>
  <div class="container">
    <div class="row">
      <div class="col">
        <PaymentRequestDetails />
      </div>
    </div>
  </div>
</template>
