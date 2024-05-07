<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount } from "vue";

const applicationStore = useApplicationStore();

// Get Applications
const allEndorsements = computed(() => applicationStore.getAllEndorsements);

// When loading component Run :
onBeforeMount(() => {
  applicationStore.getEndorsements();
});
</script>

<template>
  <div class="card mt-4 mb-5 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Endorsements</div>
      <div class="float-end">
        <router-link :to="{ name: 'applicationcreateendorsement' }">
          <button class="btn btn-info btn-sm">Create Endorsement</button>
        </router-link>
      </div>
    </h5>
    <div class="card-body">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">Effective Date</th>
            <th scope="col">Coverage Type</th>
            <th scope="col">Total Amount</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(endorsement, index) in allEndorsements" :key="index">
            <td>{{ endorsement.effectiveDate }}</td>
            <td>{{ endorsement.lob }}</td>
            <td>{{ endorsement.premium }}</td>
            <td>{{ endorsement.description }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
