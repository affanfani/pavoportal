<!-- @format -->

<script setup>
import { ref, onMounted } from "vue";
import PavoLogo from "@/assets/img/pavo_logo.png";

const texts = [
  "Welcome to PAVO Insure!",
  "We are Creating your account..",
  "Up next: Confirm details by signing the Form",
  "Up next: Confirm details by signing the Form",
  "We are almost there..",
  "We are almost there..",
  "We are almost there..",
];
const currentIndex = ref(0);
const loadingText = ref(texts[currentIndex.value]);

onMounted(() => {
  setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % texts.length;
    loadingText.value = texts[currentIndex.value];
  }, 4000);
});
</script>

<template>
  <div
    class="d-grid align-items-center justify-content-center"
    style="height: 90vh"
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
