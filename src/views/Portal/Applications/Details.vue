<script setup>
import ApplicationDetails from "@/components/Applications/ApplicationDetails.vue";
import ApplicationQuotes from "@/components/Applications/ApplicationQuotes.vue";
import AllEndorsements from "@/components/Endorsements/AllEndorsements.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { onBeforeMount } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

onBeforeMount(async () => {
  // reset the application store
  applicationStore.$reset();

  // get uid from param and load application data
  applicationStore.getApplication(route.params.uid);
});
</script>

<template>
  <div class="container">
    <div class="row">
      <div class="col">
        <ApplicationDetails />
      </div>
    </div>
    <div class="row">
      <div class="col">
        <AllEndorsements />
      </div>
    </div>
  </div>
</template>
