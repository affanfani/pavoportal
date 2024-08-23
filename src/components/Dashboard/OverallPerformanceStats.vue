<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { ref, watch } from "vue";
import GenericLoader from "../Loaders/GenericLoader.vue";

// Loading Stores
const applicationStore = useApplicationStore();
const loading = ref(true);

// Watch for changes to the performanceStats in the store
watch(
  () => applicationStore.performanceStats,
  (newStats) => {
    if (newStats) {
      loading.value = false;
    }
  },
  { immediate: true } // Runs the watcher immediately if the value is already set
);
</script>

<template>
  <div class="card mt-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Overall Performance</div>
    </h6>
    <div class="card-body">
      <template v-if="loading">
        <GenericLoader logoHeight="50vh" loadingText="Getting Performance Stats..." />
      </template>
      <template v-else>
        <div class="kpi-container">
          <div class="kpi-item">
            <h4>Total Finance Premium:</h4>
            <p>{{ applicationStore.performanceStats.total_finance_premium }}</p>
          </div>
          <hr>
          <div class="kpi-item">
            <h4>Monthly Active Loan:</h4>
            <p>{{ applicationStore.performanceStats.total_finance_premium }}</p>
          </div>
          <hr>
          <!-- Add more KPIs as needed -->
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.card-header {
  font-size: 16px;
  font-weight: bold;
  color: #004d40;
  background-color: #e0f2f1;
}

.card-body {
  padding: 20px;
}

.kpi-container {
  display: flex;
  flex-direction: column;
}

.kpi-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-item h4 {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.kpi-item p {
  font-size: 18px;
  font-weight: bold;
  margin: 0;
}

hr {
  border: 0;
  height: 1px;
  background-color: #ddd;
  margin: 10px 0;
}

.kpi-item p {
  margin-right: 40px;
}

@media (max-width: 768px) {
  .kpi-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .kpi-item h4, .kpi-item p {
    text-align: left;
    margin-bottom: 5px;
  }
}
</style>
