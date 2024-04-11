<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, onMounted } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

// Get application data
const applicationData = computed(() => applicationStore.getApplicationViewData);

onBeforeMount(async () => {
  await applicationStore.getApplication(route.params.uid);

  let iFrame = document.querySelector("#pavoIframe");
  let iFrameRequest = {
    "https://portal.sub.embed.pavoinsure.com/applicationUID":
      applicationData.value.uid,
    application_uid: applicationData.value.uid,
    access_token: import.meta.env.VITE_IFRAME_ACCESS,
  };

  iFrame.contentWindow.postMessage(
    iFrameRequest,
    "https://portal.sub.embed.pavoinsure.com/"
  );
});
</script>

<template>
  <div class="container">
    <div class="text-center my-5">
      <h2>Application Details</h2>
    </div>
    <div class="row my-5" v-if="applicationData">
      <div class="col-lg-4 text-center">
        <h3>Insured Info</h3>
        <h5>{{ applicationData.insured.name }}</h5>
        <p>
          {{ applicationData.insured.addresses.business.address1 }}<br />
          {{ applicationData.insured.addresses.business.city }},
          {{ applicationData.insured.addresses.business.state }}
          {{ applicationData.insured.addresses.business.zip }}
        </p>
        <p>
          Policy Effective Date:
          <strong>{{ applicationData.policies[0].effectiveDate }}</strong>
        </p>
      </div>
      <div class="col-lg-2 text-center">
        <h3>Application Info</h3>
        <ul>
          <li>Quote Selected</li>
          <li>Insured Signed</li>
          <li>Broker Signed</li>
          <li>Loan Activated</li>
        </ul>
      </div>
      <div class="col-lg-4 text-center">
        <h3>Financing Info</h3>
        <p>No quote has been selected yet</p>
      </div>
      <div class="col-lg-2 text-center">
        <button type="button" id="" class="btn btn-primary mt-2">
          Update Application
        </button>
        <button type="button" id="" class="btn btn-primary mt-2" disabled>
          Add Endorsement
        </button>
      </div>
    </div>
    <div class="alert alert-info" role="alert">
      Until the loan is activated, no endorsements can be created for this
      application
    </div>
    <div>
      <iframe
        id="pavoIframe"
        src="https://portal.sub.embed.pavoinsure.com/"
        width="100%"
        height="800"
      ></iframe>
    </div>
    <button class="btn btn-link w-100">
      <i class="bi bi-box-arrow-left"></i>
      Back to portal
    </button>
  </div>
</template>
