<script setup>
import { computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";

const applicationsStore = useApplicationStore();
const currentApplication = computed(
  () => applicationsStore.getCurrentApplicationData
);
</script>

<template>
  <div>
    <div class="card text-bg-light mb-4">
      <div class="card-header">Insured Information</div>
      <div class="card-body">
        <div class="container-fluid">
          <div class="col-4">
            <h6 class="card-subtitle mb-2 text-body-secondary">Insured Name</h6>
            <p class="card-text">
              {{ currentApplication.insured.contact.name }}
            </p>
          </div>
          <div class="col-4">
            <h6 class="card-subtitle mb-2 text-body-secondary">Insured Name</h6>
            <p class="card-text">
              {{ currentApplication.insured.contact.name }}
            </p>
          </div>
          <div class="col-4">
            <h6 class="card-subtitle mb-2 text-body-secondary">Insured Name</h6>
            <p class="card-text">
              {{ currentApplication.insured.contact.name }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
