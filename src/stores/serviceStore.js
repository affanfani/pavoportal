import { defineStore } from 'pinia';
import { ref } from 'vue';

export const filloutFormStore = defineStore('filloutForm', () => {
  const reloadKey = ref(Date.now());

  const refreshForm = () => {
    reloadKey.value = Date.now();
  };

  return {
    reloadKey,
    refreshForm,
  };
});
