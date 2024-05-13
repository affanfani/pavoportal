<script setup>
import EndorsementCreate from "@/components/Endorsements/EndorsementCreate.vue";
import LoadingApplication from "@/components/Loaders/UpdateLoading.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { onBeforeMount, computed } from "vue";
import { useRoute } from "vue-router";

// Loading Stores
const applicationStore = useApplicationStore();

const isLoading = computed(() => applicationStore.getIsLoadingApplication);

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

// load route data
const route = useRoute();

onBeforeMount(async () => {
  // load application data if empty
  // or uids are different
  if (
    applicationData.value == null ||
    applicationData.value.uid !== route.params.uid
  ) {
    applicationStore.getApplication(route.params.uid);
  }
});
</script>

<template>
  <div>
    <LoadingApplication v-if="isLoading" />
    <div v-else>
      <div class="endorsementCreate" v-if="applicationData">
        <div class="container">
          <div class="card mt-4 mb-5 cardPavo boxShadow">
            <h5 class="card-header">
              <div class="float-start">Create Endorsement</div>
            </h5>
            <div class="card-body">
              <EndorsementCreate />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
