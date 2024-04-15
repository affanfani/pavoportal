<!-- @format -->

<script setup>
import InsuredInfoForm from "@/components/Applications/ApplicationsEditInsured.vue";
import PoliciesInfoForm from "@/components/Applications/ApplicationsEditPolicy.vue";
import ApplicationReview from "@/components/Applications/ApplicationsEditReview.vue";
import LoadingApplicationCreate from "@/components/Loaders/ApplicationCreateLoader.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

const isLoading = computed(
  () => applicationStore.getIsLoadingCreateApplication
);
// Before Mount
onBeforeMount(async () => {
  // reset the application store
  applicationStore.$reset();

  // get uid from param
  await applicationStore.getApplication(route.params.uid);

  // Build edit Data
  applicationStore.buildSubmitData();
});
</script>

<template>
  <div class="agencyCreate">
    <LoadingApplicationCreate v-if="isLoading" />
    <div class="container" v-else>
      <div class="card my-5">
        <h5 class="card-header">Start New Application</h5>
        <div class="">
          <div class="accordion accordion-flush" id="accordionApplication">
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button
                  class="accordion-button"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseOne"
                  aria-expanded="true"
                  aria-controls="collapseOne"
                >
                  Insured Information
                </button>
              </h2>
              <div
                id="collapseOne"
                class="accordion-collapse collapse show"
                data-bs-parent="#accordionApplication"
              >
                <div class="accordion-body">
                  <InsuredInfoForm />
                </div>
              </div>
            </div>
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button
                  class="accordion-button collapsed"
                  id="policyInfoBtn"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseTwo"
                  aria-expanded="false"
                  aria-controls="collapseTwo"
                >
                  Policy Information
                </button>
              </h2>

              <div
                id="collapseTwo"
                class="accordion-collapse collapse"
                data-bs-parent="#accordionApplication"
              >
                <div class="accordion-body">
                  <PoliciesInfoForm />
                </div>
              </div>
            </div>
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button
                  id="confirmReviewBtn"
                  class="accordion-button collapsed"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseThree"
                  aria-expanded="false"
                  aria-controls="collapseThree"
                >
                  Review and Confirm Information to Submit
                </button>
              </h2>
              <div
                id="collapseThree"
                class="accordion-collapse collapse"
                data-bs-parent="#accordionApplication"
              >
                <div class="accordion-body">
                  <ApplicationReview />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style></style>
