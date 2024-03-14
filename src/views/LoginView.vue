<script setup>
import Loginsignup from '../components/LoginSingup.vue'
import PavoLogo from '../assets/img/pavo_logo.png'
</script>

<template>
  <div class="loginView">
    <div class="container">
      <div class="row">
        <div class="col text-center">
          <img :src=PavoLogo width="200" alt="">
        </div>
      </div>
      <div class="row">
        <div class="col mt-5">
          <Loginsignup />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loginView {
  margin-top: 100px;
}
</style>