<script setup>
import { defineProps } from 'vue';
import PavoLogo from "@/assets/img/pavo_logo.png";

const props = defineProps({
  logoHeight: {
    type: String,
    default: "90vh",
  },
  loadingText: {
    type: String,
    default: 'Loading your data..',
  },
});
</script>

<template>
  <div
    class="d-grid align-items-center justify-content-center"
    :style="{ height: logoHeight }"
  >
    <div class="text-center">
      <img :src="PavoLogo" width="200" alt="" />

      <h5 class="mt-4">{{ loadingText }}</h5>
      <div class="spinner-grow text-success mt-3" role="status">
        <span class="visually-hidden"></span>
      </div>
    </div>
  </div>
</template>
