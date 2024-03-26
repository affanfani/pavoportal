<script setup>
import { useMainStore } from "@/stores/mainStore";
import { computed } from "vue";

const mainStore = useMainStore();

const applications = computed(() => mainStore.getApplications);
console.log(applications);
</script>

<template>
  <div class="card mt-5">
    <h5 class="card-header">Applications</h5>
    <div class="card-body">
      <!-- <h5 class="card-title">Special title treatment</h5>
      <p class="card-text">
        With supporting text below as a natural lead-in to additional content.
      </p>
      <a href="#" class="btn btn-primary">Go somewhere</a> -->

      <table class="table">
        <thead>
          <tr>
            <th scope="col">Insured</th>
            <th scope="col">Policy Type</th>
            <th scope="col">Carrier</th>
            <th scope="col">Status</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(application, index) in applications" :key="index">
            <td>{{ application.insuredName }}</td>
            <td>{{ application.policyLOBs }}</td>
            <td>{{ application.carrierName }}</td>
            <td>{{ application.status.activated }}</td>
            <td width="10px">
              <a href="#">View&nbsp;Details</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped></style>
