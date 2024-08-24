<script setup>
import { defineProps } from 'vue';
import PavoLogo from "@/assets/img/pavo_logo.png";

const props = defineProps({
  loadingText: {
    type: String,
    default: 'Loading your data..',
  },
});
</script>

<template>
  <div
    class="d-grid align-items-center justify-content-center"
  >
    <div class="text-center">
      <h5 class="mt-4">{{ loadingText }}</h5>
      <div class="spinner-grow text-success mt-3" role="status">
        <span class="visually-hidden"></span>
      </div>
    </div>
  </div>
</template>
