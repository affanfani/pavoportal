<script setup>
import AgencyInfoForm from "@/components/Applications/ApplicationsCreateAgency.vue";
import InsuredInfoForm from "@/components/Applications/ApplicationsCreateInsured.vue";
import PoliciesInfoForm from "@/components/Applications/ApplicationsCreatePolicy.vue";
import ApplicationReview from "@/components/Applications/ApplicationsCreateReview.vue";
import LoadingApplicationCreate from "@/components/Loaders/ApplicationCreateLoader.vue";
import { useAuthStore } from "@/stores/authStore";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount } from "vue";
// Loading Stores
const applicationStore = useApplicationStore();
const authStore = useAuthStore();

const isLoading = computed(() => applicationStore.getIsLoadingApplication);

// Before Mount
onBeforeMount(() => {
  // reset the application schema
  applicationStore.resetApplicationSchema();
});
</script>

<template>
  <div class="agencyCreate">
    <LoadingApplicationCreate v-if="isLoading" />
    <div class="container" v-else>
      <div class="card my-5 cardPavo boxShadow">
        <h5 class="card-header">Start New Application</h5>
        <div class="">
          <div class="accordion accordion-flush" id="accordionApplication">
            <div class="accordion-item"  v-if="authStore.user.email === 'hello@pavoinsure.com'">
              <h2 class="accordion-header">
                <button
                  class="accordion-button"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseOne"
                  aria-expanded="true"
                  aria-controls="collapseOne"
                >
                  Agency Information
                </button>
              </h2>
              <div
                id="collapseOne"
                class="accordion-collapse collapse show"
                data-bs-parent="#accordionApplication"
              >
                <div class="accordion-body">
                  <AgencyInfoForm />
                </div>
              </div>
            </div>
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button
                  class="accordion-button collapsed"
                  id="InsuredInfoBtn"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseTwo"
                  aria-expanded="false"
                  aria-controls="collapseTwo"
                >
                  Insured Information
                </button>
              </h2>
              <div
                id="collapseTwo"
                class="accordion-collapse collapse"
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
                  data-bs-target="#collapseThree"
                  aria-expanded="false"
                  aria-controls="collapseThree"
                >
                  Policy Information
                </button>
              </h2>

              <div
                id="collapseThree"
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
                  data-bs-target="#collapseFour"
                  aria-expanded="false"
                  aria-controls="collapseFour"
                >
                  Review and Confirm Information to Submit
                </button>
              </h2>
              <div
                id="collapseFour"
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
