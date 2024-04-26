<script setup>
import { ref } from "vue";

// Define a reactive variable to control the visibility of the toast
const showToast = ref(true);

// Function to show the toast
const showTheToast = () => {
  showToast.value = true;
  setTimeout(() => {
    showToast.value = false;
  }, 5000); // Hide the toast after 5 seconds
};
</script>

<template>
  <div
    class="position-fixed toast-container top-0 end-0 p-3"
    style="z-index: 11"
  >
    <div
      class="toast"
      :class="{ show: showToast }"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="toast-header">
        <img src="..." class="rounded me-2" alt="..." />
        <strong class="me-auto">Bootstrap</strong>
        <small class="text-body-secondary">2 seconds ago</small>
        <button
          type="button"
          class="btn-close"
          data-bs-dismiss="toast"
          aria-label="Close"
        ></button>
      </div>
      <div class="toast-body">Heads up, toasts will stack automatically</div>
    </div>
  </div>
</template>
