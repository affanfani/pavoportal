<script setup>
import AgencyInfoForm from "@/components/Applications/ApplicationsCreateAgency.vue";
import InsuredInfoForm from "@/components/Applications/ApplicationsCreateInsured.vue";
import UploadPolicyDocument from "@/components/Applications/ApplicationsCreateUploadPolicyDocuments.vue";
import PoliciesInfoForm from "@/components/Applications/ApplicationsCreatePolicy.vue";
import ApplicationReview from "@/components/Applications/ApplicationsCreateReview.vue";
import LoadingApplicationCreate from "@/components/Loaders/ApplicationCreateLoader.vue";
import { useAuthStore } from "@/stores/authStore";
import { useApplicationStore } from "@/stores/applicationStore";
import { useAgencyStore } from "@/stores/agencyStore";
import { computed, onBeforeMount } from "vue";
// Loading Stores
const applicationStore = useApplicationStore();
const agencyStore = useAgencyStore();
const authStore = useAuthStore();

const isLoading = computed(() => applicationStore.getIsLoadingApplication);
const isLoadingGetAgencies = computed(() => agencyStore.getIsLoadingGetAgencies)


// Before Mount
onBeforeMount(() => {
  // reset the application schema
  applicationStore.resetApplicationSchema();
  applicationStore.resetProcessedExtractedInfo();
  applicationStore.resetProcessPDFExtracteddataQuotes();


});
</script>

<template>
  <div class="agencyCreate">
    <LoadingApplicationCreate v-if="isLoading" />
    <div class="container" v-else>
      <LoadingApplicationCreate v-if="isLoadingGetAgencies" />
      <div class="card my-5 cardPavo boxShadow">
        <h5 class="card-header">Start New Application</h5>
        <div class="">
          <div class="accordion accordion-flush" id="accordionApplication">
            <div class="accordion-item"  v-if="authStore.userRole === 'ADMIN'">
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
            <div class="accordion-item" v-if ="authStore.user.agencyFeatureFlag === 'policy_ocr' && authStore.user.agencyFeatureStatus === 1">
              <h2 class="accordion-header">
                <button
                  :class="authStore.userRole === 'ADMIN' ? 'accordion-button collapsed' : 'accordion-button'"
                  id="UploadPolicyDocsBtn"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseTwo"
                  aria-expanded="false"
                  aria-controls="collapseTwo"
                >
                  Upload Policy Documents
                </button>
              </h2>
              <div
                id="collapseTwo"
                :class="authStore.userRole === 'ADMIN' ? 'accordion-collapse collapse' : 'accordion-collapse collapse show'"
                data-bs-parent="#accordionApplication"
              >
                <div class="accordion-body">
                  <UploadPolicyDocument />
                </div>
              </div>
            </div>
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button
                  :class="authStore.userRole === 'ADMIN' ? 'accordion-button collapsed' : 'accordion-button'"
                  id="InsuredInfoBtn"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseThree"
                  aria-expanded="false"
                  aria-controls="collapseThree"
                >
                  Insured Information
                </button>
              </h2>
              <div
                id="collapseThree"
                :class="authStore.userRole === 'ADMIN' ? 'accordion-collapse collapse' : 'accordion-collapse collapse show'"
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
                  data-bs-target="#collapseFour"
                  aria-expanded="false"
                  aria-controls="collapseFour"
                >
                  Policy Information
                </button>
              </h2>

              <div
                id="collapseFour"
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
                  data-bs-target="#collapseFive"
                  aria-expanded="false"
                  aria-controls="collapseFive"
                >
                  Review and Confirm Information to Submit
                </button>
              </h2>
              <div
                id="collapseFive"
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
