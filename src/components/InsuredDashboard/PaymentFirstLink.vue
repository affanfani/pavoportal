<!-- Payment Template for First Link -->
<template>
  <div class="fillout-form-container">
    <div
      style="width:100%; height:500px;"
      :data-fillout-id="filloutId"
      data-fillout-embed-type="standard"
      data-fillout-inherit-parameters
      data-fillout-dynamic-resize
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// Define the Fillout form ID
const filloutId = ref('pCq1VeQ39nus');

// Dynamically load the Fillout script on mounted
onMounted(() => {
  const script = document.createElement('script');
  script.src = 'https://server.fillout.com/embed/v1/';
  script.onload = () => {
  };
  document.body.appendChild(script);
});
</script>

<style scoped>
.fillout-form-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}
</style>
