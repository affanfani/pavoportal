<script setup>
import { computed, onBeforeMount } from "vue";
import { useAgencyStore } from "@/stores/agencyStore";
import PavoLogo from "@/assets/img/pavo_logo.png";
import AgencyCreate from "@/components/AgencyCreate.vue";
import LoadingAgencyCreate from "@/components/Loaders/AgencyCreateLoader.vue";

// Loading Stores
const agencyStore = useAgencyStore();

const isLoading = computed(() => agencyStore.getIsLoadingCreate);

// Do stuff before mounted
onBeforeMount(() => {
  // reset the agency store
  agencyStore.$reset();
});
</script>

<template>
  <div class="agencyView">
    <LoadingAgencyCreate v-if="isLoading" />
    <div class="container" v-else>
      <div class="row mt-5">
        <div class="col text-center">
          <img :src="PavoLogo" width="200" alt="" />
        </div>
      </div>
      <div class="row">
        <div class="col my-5">
          <AgencyCreate />
        </div>
      </div>
    </div>
  </div>
</template>
