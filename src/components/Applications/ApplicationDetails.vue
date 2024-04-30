<!-- @format -->

<script setup>
import { formatCurrency } from "@/utils/format";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, ref, onMounted, watch, nextTick } from "vue";
import router from "@/router";
import HorizontalStepper from "@/components/HorizontalStepper.vue";

// Loading Stores
const applicationStore = useApplicationStore();

// Get application data
const applicationData = computed(() => applicationStore.getApplicationViewData);
const applicationStatus = ref("Select Quote");
const statusColor = ref("secondary");

const handleEditApplication = (applicationUID) => {
  router.push({
    name: "applicationedit",
    params: { uid: applicationUID },
  });
};

const showIframe = ref(false);
const iFrameSrc = ref("");
const openToEdit = ref(false);
const quoteSelected = ref(true);
const currentStep = ref(1);

const refreshIframe = () => {
  const baseUrl = import.meta.env.VITE_IFRAME_URL;
  iFrameSrc.value = `${baseUrl}?timestamp=${new Date().getTime()}`;
};

onMounted(() => {
  refreshIframe();
});

const handleLoadQuotes = () => {
  showIframe.value = true;
};

// Status Text depending on status
const steps = computed(() => ({
  created: "Select Quote",
  quoteSelected: "Need Insured Signature",
  insuredSigned: "Need Broker Signature",
  brokerSigned: "Pending Approval",
  activated: "Approved",
  intentToCancel: "Intent to Cancel",
  cancelled: "Cancelled",
}));

watch(showIframe, (newValue, oldValue) => {
  if (newValue) {
    nextTick().then(() => {
      const iFrame = document.getElementById("pavoIframe");
      if (iFrame) {
        const iFrameRequest = {
          application_uid: applicationData.value.uid,
          access_token: import.meta.env.VITE_IFRAME_ACCESS,
        };
        setTimeout(() => {
          iFrame.contentWindow.postMessage(
            iFrameRequest,
            import.meta.env.VITE_IFRAME_URL
          );
        }, 2000);
      }
    });
  }
});
</script>

<template>
  <HorizontalStepper :steps="steps" :currentStep="currentStep" />

  <div class="card mt-5 cardPavo boxShadow" v-if="applicationData">
    <h5 class="card-header">
      <div class="float-start me-2">Application Details</div>
      <div v-if="openToEdit" class="float-end xs-text">
        <ul class="list-inline p-0 my-0">
          <li class="list-inline-item">
            <!-- Button show quotes -->
            <button
              @click="handleLoadQuotes()"
              type="button"
              class="btn btn-info btn-sm"
            >
              See Quotes
            </button>
          </li>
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
    v-if="showIframe && applicationData"
    class="card mt-3 cardPavo boxShadow"
  >
    <h5 class="card-header">
      <div class="float-start">Quotes</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Embed -->
        <div class="col-lg-12">
          <iframe
            id="pavoIframe"
            :src="iFrameSrc"
            width="100%"
            height="600"
          ></iframe>
        </div>
      </div>
    </div>
  </div>
</template>
