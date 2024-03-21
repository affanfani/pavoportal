<script setup>
import { useAuthStore } from "@/stores/authStore";
import Loginsignup from "@/components/LoginSingup.vue";
import MagicLinkSent from "@/components/MagicLinkSent.vue";
import PavoLogo from "@/assets/img/pavo_logo.png";
import { computed } from "vue";

const authStore = useAuthStore();
const userWaitingForLink = computed(() => authStore.getUserWaitingMagicLink);
</script>

<template>
  <div class="loginView">
    <div class="container">
      <div class="row mt-5">
        <div class="col text-center">
          <img :src="PavoLogo" width="200" alt="" />
        </div>
      </div>
      <div class="row">
        <div class="col my-5">
          <Loginsignup v-if="!userWaitingForLink" />
          <MagicLinkSent v-if="userWaitingForLink" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loginView {
  max-width: 460px;
  margin: auto;
  min-height: 500px;
}
</style>
