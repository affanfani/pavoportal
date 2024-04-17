<!-- @format -->

<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, ref, onMounted, watch, nextTick } from "vue";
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

const showIframe = ref(false);
const iFrameSrc = ref("");

const refreshIframe = () => {
  const baseUrl = import.meta.env.VITE_IFRAME_URL;
  iFrameSrc.value = `${baseUrl}?timestamp=${new Date().getTime()}`;
}

onMounted(() => {
  refreshIframe();
});

const handleLoadQuotes = () => {
  showIframe.value = true;
};

watch(applicationData, (newValue) => {
  if (newValue) {
    console.log(applicationData.value.showQuotes);
    if (applicationData.value.showQuotes) {
      handleLoadQuotes();
    }
  }
});

watch(showIframe, (newValue) => {
  if (newValue) {
    nextTick().then(() => {
      const iFrame = document.getElementById('pavoIframe');
      if (iFrame) {
        const iFrameRequest = {
          application_uid: applicationData.value.uid,
          access_token: import.meta.env.VITE_IFRAME_ACCESS,
        };
        setTimeout(() => {
          iFrame.contentWindow.postMessage(iFrameRequest, import.meta.env.VITE_IFRAME_URL);
        }, 250);
      }
    });
  }
});
</script>

<template>
  <div class="card mt-5" v-if="applicationData">
    <h5 class="card-header">
      <div class="float-start">Application Details</div>
      <span class="badge rounded-pill text-bg-info ml-5">{{ applicationData.status }}</span>
      <div class="float-end xs-text">
        <ul class="list-inline p-0 my-0">
          <li class="list-inline-item">
            <!-- Button show quotes -->
            <button
              @click="handleLoadQuotes()"
              type="button"
              class="btn btn-primary btn-sm"
            >
              See Quotes
            </button>
          </li>
          <li class="list-inline-item">
            <button
              @click="handleEditApplication(applicationData.uid)"
              class="btn btn-link btn-sm"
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
      </div>
    </div>
  </div>
  <div v-if="showIframe && applicationData" class="card mt-3">
    <h5 class="card-header">
      <div class="float-start">Quotes</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Embed -->
        <div class="col-lg-12">
          <iframe id="pavoIframe" :src="iFrameSrc" width="100%" height="600"></iframe>
        </div>
      </div>
    </div>
  </div>
</template>
