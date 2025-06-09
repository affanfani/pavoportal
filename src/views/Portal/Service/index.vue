<script setup>
import { ref, onMounted, nextTick, watch } from "vue";
import { onBeforeRouteLeave } from "vue-router";
import { filloutFormStore } from '@/stores/serviceStore';

const showForm = ref(false);
const formStore = filloutFormStore();

const removeFilloutScript = () => {
  const script = document.getElementById("fillout-script");
  if (script) {
    script.remove();
  }
};

const addFilloutScript = () => {
  const script = document.createElement("script");
  script.id = "fillout-script";
  script.src = "https://server.fillout.com/embed/v1/";
  script.async = true;
  document.body.appendChild(script);
};

const loadFilloutForm = async () => {
  showForm.value = false;
  await nextTick();
  removeFilloutScript();
  await nextTick();
  showForm.value = true;
  await nextTick();
  addFilloutScript();
};

onMounted(() => {
  loadFilloutForm();
});

onBeforeRouteLeave(() => {
  removeFilloutScript();
});

watch(
  () => formStore.reloadKey,
  () => {
    loadFilloutForm();
  }
);

</script>

<template>
  <div class="container" v-if="showForm" :key="formStore.reloadKey">
    <div 
          style="width:100%;height:500px;" 
          data-fillout-id="kNfMZNCeFtus" 
          data-fillout-embed-type="standard" 
          data-fillout-inherit-parameters 
          data-fillout-dynamic-resize>      
    </div>    
  </div>
</template>