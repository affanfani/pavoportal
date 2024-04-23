<script setup>
import { computed } from "vue";
import { useAgencyStore } from "@/stores/agencyStore";
import { useAuthStore } from "@/stores/authStore";
import PavoLogo from "@/assets/img/pavo_logo.png";
import NotYetInvited from "@/components/NotYetInvited.vue";
import AgencyExist from "@/components/AgencyExist.vue";
import NotYetApproved from "@/components/NotYetApproved.vue";

// Loading Stores
const authStore = useAuthStore();
const agencyStore = useAgencyStore();

// Check if Agency exists
const agencyExist = computed(() => agencyStore.getAgencyExits);

// Variables to validate if user is logged in and account exists
const accountExists = computed(() => authStore.getAccountExists);
const isApproved = computed(() => authStore.getIsApproved);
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
          <NotYetApproved v-if="accountExists && !isApproved" />
          <AgencyExist v-else-if="agencyExist" />
          <NotYetInvited v-else />
        </div>
      </div>
    </div>
  </div>
</template>
