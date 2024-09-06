<script setup>
import pavoAstronauts202 from "@/assets/img/pavo_astronauts202.png";
import { defineProps } from 'vue';

const props = defineProps({
  paymentType: {
    type: String,
    required: true
  }
});
</script>

<template>
  <div
    class="d-grid main-grid gridContainer align-items-center justify-content-center"
    style="height: 90vh"
  >
    <div class="text-center">
      <h4 class="mb-3 pavoColor">We Have Liftoff!</h4>
      <img :src="pavoAstronauts202" width="200" alt="" />

      <div class="mt-4 p-3">
        <p v-if="props.paymentType ==='down_payment'">
          The down payment has been successfully processed and is now in orbit.
          For now, everything is on course—no further action is needed.
        </p>
        <p v-else-if="props.paymentType ==='monthly_payment'">
          The monthly payment has been successfully processed and is now in orbit.
          For now, everything is on course—no further action is needed.
        </p>
        <p v-else-if="props.paymentType ==='recurring_scheduled'">
          The monthly payment has been successfully scheduled and is now in orbit.
          For now, everything is on course—no further action is needed.
        </p>
        <p>Thank you for your busineess.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gridContainer {
  margin: auto;
  max-width: 480px;
}
</style>
