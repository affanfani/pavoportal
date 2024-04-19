<!-- @format -->

<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import AllApplications from "@/components/Applications/AllApplications.vue";

const authStore = useAuthStore();

const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div class="main-container" v-else>
      <div class="row">
        <div class="col-lg-9">
          <AllApplications />
        </div>
        <div class="col-lg-3">users</div>
      </div>
    </div>
  </div>
</template>
