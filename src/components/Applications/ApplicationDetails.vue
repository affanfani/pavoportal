<script setup>
import router from "@/router";
import ApplicationQuotes from "@/components/Applications/ApplicationsQuotes.vue";

import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

// Get application data
const applicationData = computed(() => applicationStore.getApplicationViewData);

const handleEditApplication = (applicationUID) => {
  router.push({
    name: "applicationedit",
    params: { uid: applicationUID },
  });
};

onBeforeMount(async () => {
  // reset the application store
  applicationStore.$reset();

  // get uid from param
  applicationStore.getApplication(route.params.uid);
});
</script>

<template>
  <div class="card mt-5" v-if="applicationData">
    <h5 class="card-header">
      <div class="float-start">Application Details</div>
      <div class="float-end xs-text">
        <ul class="list-inline p-0 my-0">
          <li class="list-inline-item">
            <ApplicationQuotes :applicationUID="applicationData.uid" />
          </li>
          <li class="list-inline-item">
            <button
              @click="handleEditApplication(applicationData.uid)"
              class="btn btn-link btn-sm"
            >
              <i class="bi bi-pen"></i>
              Edit Policy
            </button>
          </li>
        </ul>
      </div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Insured Info -->
        <div class="col-lg-4">
          <div class="card my-2">
            <div class="card-body">
              <h5 class="card-title">Insured Info</h5>
              <h6 class="card-subtitle mb-2 text-body-secondary">
                {{ applicationData.insured.name }}
              </h6>
              <p class="card-text">
                {{ applicationData.insured.addresses.business.address1 }}<br />
                {{ applicationData.insured.addresses.business.city }},
                {{ applicationData.insured.addresses.business.state }}
                {{ applicationData.insured.addresses.business.zip }}
                <br /><br />
              </p>
              <small>
                Policy Effective Date:
                {{ applicationData.policies[0].effectiveDate }}
              </small>
            </div>
          </div>
        </div>

        <!-- Financing Info -->
        <div class="col-lg-5">
          <div class="card my-2">
            <div class="card-body">
              <h5 class="card-title">Financing Info</h5>
              <h6 class="card-subtitle mb-2 text-body-secondary">
                <small>Does not includes endorsements</small>
              </h6>
              <ul class="list-unstyled">
                <li>Amount financed :</li>
                <li>Due at Sining :</li>
                <li>Number of Payments :</li>
                <li>Payment Ammount :</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Application Status -->
        <div class="col-lg-3">
          <div class="card my-2">
            <div class="card-body">
              <h5 class="card-title">Status</h5>
              <h6 class="card-subtitle mb-2 text-body-secondary">
                <small>Application Status</small>
              </h6>
              <ul class="list-unstyled">
                <li><i class="bi bi-check2-circle"></i> Quote Selected</li>
                <li><i class="bi bi-check2-circle"></i> Insured Signed</li>
                <li><i class="bi bi-check2-circle"></i> Broker Signed</li>
                <li><i class="bi bi-circle"></i> Loan Activated</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
