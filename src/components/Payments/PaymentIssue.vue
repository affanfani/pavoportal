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
      <h5 class="mt-5">
        Something went wrong, please try again in a couple of minutes.
        <br /><br />
        If this issue persist please contact us at
        <a href="mailto:hello@pavoinsure.com">hello@pavoinsure.com</a>
      </h5>
    </div>
  </div>
</template>
