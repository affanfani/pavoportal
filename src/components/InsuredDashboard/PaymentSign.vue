<script setup>
import { useInsuredStore } from "@/stores/insuredStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import SignatureLoader from "@/components/Loaders/SignatureLoader.vue";
import PaymentSucceed from "@/components/InsuredDashboard/PaymentSucceed.vue";
import PaymentIssue from "@/components/InsuredDashboard/PaymentIssue.vue";
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import input1 from "@/assets/img/input1.png";
import siuprem from "@/assets/img/siuprem.png";
import firstlink from "@/assets/img/firstlink.png";
import SignaturesForm from "@/components/Signatures/SignaturesForm.vue";
import { useToastStore } from "@/stores/toastStore";
import { useFileUploadStore } from "@/stores/fileUploadStore";
import { ref, onBeforeMount, computed, watch, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { Form, Field, ErrorMessage } from "vee-validate";
import { defineProps } from 'vue';
import { useApplicationStore } from "../../stores/applicationStore";

// Loading Stores
const insuredStore = useInsuredStore();
const fileUpload = useFileUploadStore();
const toastStore = useToastStore();
const applicationStore = useApplicationStore();
const props = defineProps({
  useSignatureLoader: {
    type: Boolean,
    default: false
  }
});

// load route data
const route = useRoute();

// Get application Payment data
const paymentData = computed(() => insuredStore.getApplicationPaymentData);

// Signature Processed Status
const signatureProcessed = ref();

// Processing Signature loader
const processingSignature = ref(false);
const showSignatureLoader = ref(false);

// Signatures Form Ref
const signaturesFormRef = ref(null);

const status = ref("quoteAccepted");

watch([paymentData], ([newPaymentData]) => {
  // Set paymentType based on applicaton status
  status.value = newPaymentData.status;
}, { immediate: true });

const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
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

// Gets form data on submit and post
const onSubmit = async (formData) => {
  if (
    (status.value === 'quoteAccepted' && !paymentData.value.pfa_signed)
    ||
    (
      signaturesFormRef.value
    )
  ) {
    // check Required signature
    if (!(await signaturesFormRef.value.signatureCheck())) {
      return;
    }
    processingSignature.value = true;

    // Get Signature File
    const signerFullName = signaturesFormRef.value.fullName;
    const signerJobTitle = signaturesFormRef.value.jobTitle;
    const signatureFile = await signaturesFormRef.value.getSignatureFile();

    // upload Signature File
    const signFileName = await fileUpload.uploadFile(signatureFile);

    // attach signature to Insure
    const signUploaded = await fileUpload.uploadSignInsured(
      signFileName,
      route.params.uid,
      paymentData.value.quote_uid_to_sign,
      signerFullName,
      signerJobTitle
    );

    // If Signature File is null, show error
    if (signFileName === null || signUploaded !== true) {
      toastStore.showToastNotification(
        "Signature Error",
        "We are having issues with your Signature.  Please reload and try again, if issues continue, contact us at hello@pavoinsure.com"
      );
      return;
    }

    signatureProcessed.value = true;
  }

  processingSignature.value = false;
  const res = await applicationStore.updateStatus(paymentData.value.application_uid,"pendingApproval")

  // Set processing to true
  processingSignature.value = true;
  showSignatureLoader.value = true;

  if (signatureProcessed.value) {
    window.location.reload();
  }
  if (!signatureProcessed.value || !props.useSignatureLoader) {
    showSignatureLoader.value = false;
  }

  // Set processing to false
  processingSignature.value = false;
};

/* onBeforeMount(() => {
  // get uid from param and load application data
  insuredStore.getPaymentdata(route.params.uid);
}); */
</script>

<template>
  <div>
    <div class="card mt-4 mb-5 boxShadow cardPavo">
      <h5 class="card-header">
        <div class="float-start">Please Sign</div>
      </h5>

      <!-- Show Loader while getting data -->
      <MainLoading v-if="!paymentData && paymentData != false" />

      <!-- Show Loader while getting data -->
      <SignatureLoader v-else-if="processingSignature || showSignatureLoader" />

      <!-- Payment Succeed  -->
      <PaymentSucceed v-else-if="signatureProcessed" />

      <!-- Payment Issue  -->
      <PaymentIssue v-else-if="signatureProcessed == false || paymentData == false" />

      <!-- When getting data show -->
      <div class="card-body py-4" v-else>
        
        <div class="mt-2" style="text-align:center;">
          <button @click="handleDownloadQuote(paymentData.pfa_url)" type="button"
            class="btn btn-info me-2 mb-4">
            View Finance Agreement for Signature
          </button>

          <Form @submit="onSubmit">
            <!-- Signature -->
            <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" source="insured" :provider="paymentData.provider"/>
            <!-- Submit button -->
            <div class="form-floating col-lg-6 offset-lg-3 mt-4">
              <p>
                By clicking <strong>"Sign"</strong> you are <strong>agreeing</strong> to the <strong>terms and conditions</strong>, <br>of the Premium Finance Agreement
              </p>
              <button type="submit" class="btn btn-primary">
                Sign
              </button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activePayment {
  border-color: #006269;
}
</style>