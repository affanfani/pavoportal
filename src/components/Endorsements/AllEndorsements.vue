<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { formatCurrency } from "@/utils/format";
import { computed } from "vue";
import LOBs from "@/assets/json/lob.json";
import { findLOB } from "@/utils/arraySortFind";

const applicationStore = useApplicationStore();

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

// show endorsements component
const showEndorsements = computed(() =>
  ["latePayment", "intentToCancel", "activated"].includes(
    applicationData.value.status
  )
    ? true
    : false
);

// Get policy endorsements
const applicationEndorsements = computed(() => {
  let endorsements_list = [];
  applicationData.value.endorsements.forEach((endorsement) => {
    endorsement.policies.forEach((policy) => {
      endorsements_list.push(policy);
    });
  });
  
  return endorsements_list;
});
</script>

<template>
  <div
    class="card my-4 cardPavo boxShadow"
    v-if="applicationData && showEndorsements"
  >
    <h5 class="card-header">
      <div class="float-start">Endorsements</div>
      <div class="float-end">
        <router-link
          :to="{ name: 'endorsementcreate', uid: applicationData.uid }"
        >
          <button class="btn btn-info btn-sm">Create Endorsement</button>
        </router-link>
      </div>
    </h5>
    <div class="card-body">
      <!-- show No endorsements -->
      <div v-if="applicationEndorsements.length == 0">
        No endorsements has been created yet.
      </div>

      <!-- Table of endorsemnts -->
      <table v-else class="table table-striped">
        <thead>
          <tr>
            <th scope="col">Effective Date</th>
            <th scope="col">Coverage Type</th>
            <th scope="col">Total Amount</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(endorsement, index) in applicationEndorsements"
            :key="index"
          >
            <td>{{ endorsement.effectiveDate }}</td>
            <td>{{ findLOB(LOBs, endorsement.lobUid) }}</td>
            <td>{{ formatCurrency(endorsement.premium) }}</td>
            <td>{{ endorsement.description }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
