<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import PavoLogo from "@/assets/img/pavo_logo.png";
import NotYetInvited from "@/components/NotYetInvited.vue";
import CreateAgency from "@/components/CreateAgency.vue";
import AgencyExist from "@/components/AgencyExist.vue";

const route = useRoute();

// Option to create a new agency
const createAgency = computed(() => {
  return route.name === "createagency" ? true : false;
});

// When Agency already exist
const agencyExist = computed(() => {
  return route.name === "agencyexist" ? true : false;
});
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
          <CreateAgency v-if="createAgency" />
          <AgencyExist v-else-if="agencyExist" />
          <NotYetInvited v-else />
        </div>
      </div>
    </div>
  </div>
</template>
