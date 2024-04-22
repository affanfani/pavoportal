<!-- @format -->

<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import AllApplications from "@/components/Applications/AllApplications.vue";
import AllUsers from "@/components/Users/AllUsers.vue";

// Loading Stores
const authStore = useAuthStore();

// Get isApproved
const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
  <div class="container">
    <NotYetApproved v-if="!isApproved" />
    <div class="main-container" v-else>
      <div class="row">
        <div class="col-lg-3"><AllUsers /></div>
        <div class="col-lg-9">
          <AllApplications />
        </div>
      </div>
    </div>
  </div>
</template>
