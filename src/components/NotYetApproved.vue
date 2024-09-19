<script setup>
import { useAuthStore } from "@/stores/authStore";

const authStore = useAuthStore();

// handle Signout
const handleSignOut = () => {
  authStore.signOutUser();
};
</script>

<template>
  <div class="agency">
    <!-- Not Yet Invited Message -->
    <div class="my-5 text-center">
      <h4 class="mb-3">Your account has not yet been approved by Pavo</h4>
      <p>Most accounts get approved within 24hrs after signup.</p>
      <p>
        If you do not hear back from us within that time, please contact us at
        <a target="_blank" href="Mailto:hello@pavoinsure.com"
          >hello@pavoinsure.com</a
        >
      </p>
    </div>

    <!-- SignOut -->
    <div class="my-4 text-center">
      <button @click="handleSignOut()" class="btn btn-link">
        <i class="bi bi-box-arrow-left"></i>
        Sign Out
      </button>
    </div>
  </div>
</template>

<style scoped>
.agency {
  margin: auto;
  min-height: 500px;
}
</style>
