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
    <!-- Insured Info -->
    <div class="card text-bg-light mb-4">
      <div class="card-header">Insured Information</div>
      <div class="card-body">
        <div class="row">
          <!-- Insured Name -->
          <div class="col-sm-6 col-lg-4">
            <h6 class="card-subtitle">Name Insured</h6>
            <div class="mb-4" v-if="currentApplication.insured.contact">
              {{ currentApplication.insured.contact.name }}
            </div>
          </div>

          <!-- Insured Email -->
          <div class="col-sm-6 col-lg-4">
            <h6 class="card-subtitle">Insured Email</h6>
            <div class="mb-4" v-if="currentApplication.insured.contact">
              {{ currentApplication.insured.contact.email }}
            </div>
          </div>

          <!-- Insured Phone -->
          <div class="col-sm-6 col-lg-4">
            <h6 class="card-subtitle">Insured Phone</h6>
            <div class="mb-4" v-if="currentApplication.insured.contact">
              {{ currentApplication.insured.contact.phone }}
            </div>
          </div>

          <!-- Insured Address -->
          <div class="col-sm-6 col-lg-4">
            <h6 class="card-subtitle">Address</h6>
            <div class="mb-4" v-if="currentApplication.insured.address">
              {{ currentApplication.insured.address.address1 }}
            </div>
          </div>

          <!-- Insured Address City -->
          <div class="col-sm-6 col-lg-4">
            <h6 class="card-subtitle">City</h6>
            <div class="mb-4" v-if="currentApplication.insured.address">
              {{ currentApplication.insured.address.city }}
            </div>
          </div>

          <!-- Insured Address State -->
          <div class="col-sm-6 col-lg-2">
            <h6 class="card-subtitle">State</h6>
            <div class="mb-4" v-if="currentApplication.insured.address">
              {{ currentApplication.insured.address.state }}
            </div>
          </div>

          <!-- Insured Address State -->
          <div class="col-sm-6 col-lg-2">
            <h6 class="card-subtitle">Zipcode</h6>
            <div class="mb-4" v-if="currentApplication.insured.address">
              {{ currentApplication.insured.address.zip }}
            </div>
          </div>
        </div>
      </div>
    </div>

    {{ currentApplication.policies }}
    <!-- Policies Info -->
    <div
      class="card text-bg-light mb-4"
      v-for="(policy, key) in currentApplication.policies"
      :key="key"
    >
      {{ policy[key].policy }}
    </div>
  </div>
</template>
