<script setup>
import pavoAstronauts202 from "@/assets/img/pavo_astronauts202.png";
</script>

<template>
  <div
    class="d-grid main-grid gridContainer align-items-center justify-content-center"
    style="height: 90vh"
  >
    <div class="text-center">
      <h4 class="mb-3 pavoColor">Houston, we have a problem!</h4>
      <img :src="pavoAstronauts202" width="200" alt="" />

      <div class="mt-4 p-3">
        <p>
          It looks like we are experiencing an issue. Hang tight while we
          resolve it. If you need immediate assistance, contact
          <br />
          <a class="pavoColor" href="mailto:hello@pavoinsure.com"
            >hello@pavoinsure.com</a
          >
        </p>
      </div>
      <p>Thank you for your patience and understanding.</p>
    </div>
  </div>
</template>

<style scoped>
.gridContainer {
  margin: auto;
  max-width: 480px;
}
</style>
