<script setup>
import router from "@/router";
import ApplicationsSearch from "@/components/Applications/ApplicationsSearch.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, ref } from "vue";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Applications Search
const allApplicationsSearch = computed(
  () => applicationStore.getApplicationsSearch
);
// Get Applications
const allApplications = computed(() => {
  // If Search Term is not null return search results
  if (allApplicationsSearch.value !== null) {
    return allApplicationsSearch.value;
  }
  // Else return all applications
  return applicationStore.getAllApplicationsData;
});

// Limit of applications to be displayed
const limit = ref(25);

// Load more and Increase Limit by 25
const handleIncreaseLimit = () => {
  // Value increase by 25
  limit.value = limit.value + 25;

  // If limit is equal to all applications length - 25 then get more applications
  if (limit.value == allApplications.value.length - 25) {
    applicationStore.getApplications(allApplications.value.length);
  }
};

// When Clicking New Quote
const handleNewQuote = () => {
  router.push({ name: "applicationcreate" });
};

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteSelected: "Need Signatures",
  insuredSigned: "Need Signatures",
  brokerSigned: "Need Signatures",
  completed: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  cancelled: "Canceled",
}));

const handleViewDetails = (applicationUID) => {
  router.push({
    name: "applicationdetails",
    params: { uid: applicationUID },
  });
};

// When loading methods to Run :
onBeforeMount(() => {
  // get applications
  applicationStore.getApplications();
});
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h5 class="card-header">
      <div class="float-start">Applications</div>
      <div class="float-end">
        <button @click="handleNewQuote" class="btn btn-info btn-sm">
          Start New Quote
        </button>
      </div>
    </h5>
    <div class="card-body">
      <ApplicationsSearch :status-text="statusText" />
      <div v-if="allApplications">
        <table class="table table-striped">
          <thead>
            <tr>
              <th width="20%" scope="col">Insured</th>
              <th scope="col">Policy Type</th>
              <th scope="col">Carrier</th>
              <th scope="col">Status</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(application, index) in allApplications.slice(0, limit)"
              :key="index"
            >
              <td>{{ application.insuredName }}</td>
              <td>
                <ul class="detail-list">
                  <li
                    v-for="(lob, index) in application.policyLOBs.split(', ')"
                    :key="index"
                  >
                    {{ lob }}
                  </li>
                </ul>
              </td>
              <td>
                <ul class="detail-list">
                  <li
                    v-for="(carrier, index) in application.carriers.split(', ')"
                    :key="index"
                  >
                    {{ carrier }}
                  </li>
                </ul>
              </td>
              <td>
                <span
                  class="badge rounded-pill"
                  :class="{
                    'status-bg-select': application.status === 'created',
                    'status-bg-signatures': [
                      'quoteSelected',
                      'insuredSigned',
                      'brokerSigned',
                    ].includes(application.status),
                    'status-bg-pending': application.status === 'completed',
                    'status-bg-activated': application.status === 'activated',
                    'status-bg-late': application.status === 'latePayment',
                    'status-bg-intent': application.status === 'intentToCancel',
                    'status-bg-cancelled': application.status === 'cancelled',
                  }"
                  >{{ statusText[application.status] }}</span
                >
              </td>
              <td width="10px">
                <button
                  @click="handleViewDetails(application.uid)"
                  class="btn btn-link btn-sm"
                >
                  View&nbsp;Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Show more applications if limit is less than applications length-->
        <div v-if="allApplications.length > limit">
          <button class="btn btn-link w-100" @click="handleIncreaseLimit()">
            Load more..
          </button>
        </div>
      </div>

      <!-- No Applications Message -->
      <div class="text-center" v-else>
        <h5>No Applications Yet</h5>
        <p class="mt-4">
          Wecome to your Pavo Broker Portal.<br /><br />Here you will see an
          overview of all your applications. <br />Ready to get started? Start
          your first quote now.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
button.btn-sm {
  font-size: 12px;
}
table thead th {
  font-size: 14px;
  font-weight: 500;
  color: #006269 !important;
}
table tbody {
  font-size: 13px;
}
.detail-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
  line-height: normal;
}
</style>
