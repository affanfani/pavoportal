<!-- @format -->

<script setup>
import PavoLogo from "@/assets/img/pavo_logo.png";
</script>

<template>
  <div
    class="d-grid align-items-center justify-content-center"
    style="height: 90vh"
  >
    <div class="text-center">
      <img :src="PavoLogo" width="200" alt="" />

      <h5 class="mt-4">Updating your data..</h5>
      <div class="spinner-grow text-success mt-3" role="status">
        <span class="visually-hidden"></span>
      </div>
    </div>
  </div>
</template>
