<script setup>
import { computed } from "vue";
import { useMainStore } from "@/stores/mainStore";
import PavoLogo from "@/assets/img/pavo_logo.png";
import NotYetInvited from "@/components/NotYetInvited.vue";
import AgencyExist from "@/components/AgencyExist.vue";

// When Agency already exist
const mainStore = useMainStore();
const agencyExist = computed(() => mainStore.getAgencyExits);
</script>

<template>
  <div class="agencyView">
    <div class="container">
      <div class="row mt-5">
        <div class="col text-center">
          <img :src="PavoLogo" width="200" alt="" />
        </div>
      </div>
      <div class="row">
        <div class="col my-5">
          <AgencyExist v-if="agencyExist" />
          <NotYetInvited v-else />
        </div>
      </div>
    </div>
  </div>
</template>
