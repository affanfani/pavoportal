<script setup>
import { useToastStore } from "@/stores/toastStore";
import { watch } from "vue";
import { useToast } from "primevue/usetoast";
import Toast from "primevue/toast";

// Loading Stores
const toastStore = useToastStore();

const toast = useToast();

watch(toastStore.toastNotifications, () => {
  const notification = toastStore.toastNotifications.slice(-1).pop();
  toast.add({
    severity: "info",
    summary: notification.header,
    detail: notification.body,
    life: 3000,
  });
});
</script>

<template>
  <div>
    <Toast position="bottom-right" group="br" />
  </div>
</template>
