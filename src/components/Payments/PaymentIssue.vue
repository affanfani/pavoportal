<script setup>
import pavoAstronauts202 from "@/assets/img/pavo_astronauts202.png";
</script>

<template>
  <div
    class="d-grid align-items-center justify-content-center"
    style="height: 90vh"
  >
    <div class="text-center">
      <img :src="pavoAstronauts202" width="200" alt="" />

      <h4 class="mt-3 pavoColor">Houston, we have a problem!</h4>
      <h5 class="mt-5">
        Something went wrong, please try again in a couple of minutes.
        <br /><br />
        If this issue persist(s) please contact us at
        <a href="mailto:hello@pavoinsure.com">hello@pavoinsure.com</a>
      </h5>
    </div>
  </div>
</template>
