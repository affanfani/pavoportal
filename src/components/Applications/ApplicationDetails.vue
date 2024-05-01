<script setup>
import ApplicationQuotes from "@/components/Applications/ApplicationQuotes.vue";
import HorizontalStepper from "@/components/HorizontalStepper.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { formatCurrency } from "@/utils/format";
import { computed, ref } from "vue";
import router from "@/router";

// Loading Stores
const applicationStore = useApplicationStore();

// Get application data
const applicationData = computed(() => applicationStore.getApplicationViewData);

const handleEditApplication = (applicationUID) => {
  router.push({
    name: "applicationedit",
    params: { uid: applicationUID },
  });
};

const showQuotes = ref(false);
const openToEdit = ref(false);
const quoteSelected = ref(true);
</script>

<template>
  <div class="card mt-5 cardPavo boxShadow" v-if="applicationData">
    <h5 class="card-header">
      <div class="float-start me-2">Application Details</div>
      <div v-if="openToEdit" class="float-end xs-text">
        <ul class="list-inline p-0 my-0">
          <li class="list-inline-item">
            <button
              @click="handleEditApplication(applicationData.uid)"
              class="btn btn-link text-white btn-sm"
            >
              <i class="bi bi-pen"></i>
              Edit Application
            </button>
          </li>
        </ul>
      </div>
    </h5>
    <div class="card-body">
      <!-- stepper -->
      <div class="row">
        <HorizontalStepper :status="applicationData.status" />
      </div>

      <div class="row">
        <!-- Insured Info -->
        <div class="col-lg-8">
          <div class="card my-2">
            <div class="card-body">
              <h5 class="card-title">Insured Info</h5>
              <h6 class="card-subtitle mb-2 text-body-secondary">
                {{ applicationData.insured.name }}
              </h6>
              <p class="card-text">
                {{ applicationData.insured.address.address1 }}<br />
                {{ applicationData.insured.address.city }},
                {{ applicationData.insured.address.state }}
                {{ applicationData.insured.address.zip }}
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
        <div class="col-lg-4">
          <div class="card my-2">
            <div class="card-body">
              <h5 class="card-title">Financing Info</h5>
              <div v-if="!quoteSelected">No quote has been selected yet</div>
              <ul v-if="quoteSelected" class="list-unstyled">
                <li>
                  Amount financed :
                  {{
                    formatCurrency(
                      applicationData.quotes[0].quoteTerms.amountFinanced
                    )
                  }}
                </li>
                <li>
                  Due at Sining :
                  {{
                    formatCurrency(
                      applicationData.quotes[0].quoteTerms.dueAtSigning
                    )
                  }}
                </li>
                <li>
                  Number of Payments :
                  {{ applicationData.quotes[0].quoteTerms.numberOfPayments }}
                </li>
                <li>
                  Payment Ammount :
                  {{
                    formatCurrency(
                      applicationData.quotes[0].quoteTerms.paymentAmount
                    )
                  }}
                </li>
              </ul>
              <h6
                v-if="quoteSelected"
                class="card-subtitle mb-2 text-body-secondary"
              >
                <small><i>* Does not include endorsements</i></small>
              </h6>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    v-if="showQuotes && applicationData.quotes"
    class="card mt-3 cardPavo boxShadow"
  >
    <h5 class="card-header">
      <div class="float-start">Quotes</div>
      <div v-if="openToEdit" class="float-end main-text mt-2">
        <i>All Quotes are subject to review</i>
      </div>
    </h5>
    <div class="card-body">
      <ApplicationQuotes :applicationData="applicationData" />
    </div>
  </div>
</template>
