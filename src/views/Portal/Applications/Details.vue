<!-- @format -->

<script setup>
import ApplicationDetails from "@/components/Applications/ApplicationDetails.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { onBeforeMount } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

// const isLoading = computed(
//   () => applicationStore.getIsLoadingCreateApplication
// );

onBeforeMount(async () => {
  // reset the application store
  applicationStore.$reset();

  // get uid from param
  applicationStore.getApplication(route.params.uid);
});
</script>

<template>
  <div class="container">
    <div class="row">
      <div class="col"><ApplicationDetails /></div>
    </div>
    <div class="row">
      <div class="col"></div>
    </div>
  </div>
</template>
