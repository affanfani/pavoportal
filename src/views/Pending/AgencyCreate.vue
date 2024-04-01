<script setup>
import PavoLogo from "@/assets/img/pavo_logo.png";
import AgencyCreate from "@/components/AgencyCreate.vue";
</script>

<template>
  <div class="agencyView">
    <div class="container">
      <div class="row mt-5">
        <div class="col text-center">
          <img :src="PavoLogo" width="200" alt="" />
        </div>
      </div>
      <div class="row">
        <div class="col my-5">
          <AgencyCreate />
        </div>
      </div>
    </div>
  </div>
</template>
