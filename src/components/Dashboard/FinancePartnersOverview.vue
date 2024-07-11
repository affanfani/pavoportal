<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { computed, onBeforeMount, onMounted, ref } from "vue";
import Chart from "primevue/chart";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Applications
const allApplications = computed(() => {
  // If Search Term is not null return search results
  if (allApplicationsSearch.value !== null) {
    return allApplicationsSearch.value;
  }
  // Else return all applications
  return applicationStore.getAllApplicationsData;
});

onMounted(() => {
  chartData.value = setChartData();
  chartOptions.value = setChartOptions();
});

const chartData = ref();
const chartOptions = ref();

const setChartData = () => {
  return {
    labels: ["Capital", "Agile", "Stetson", "Go 2"],
    datasets: [
      {
        type: "bar",
        label: "Active",
        backgroundColor: "#006269",
        data: [5, 3, 8, 6],
      },
      {
        type: "bar",
        label: "Pending Cancelation",
        backgroundColor: "#ffe281",
        data: [7, 4, 3, 1],
      },
      {
        type: "bar",
        label: "Canceled",
        backgroundColor: "#00a0ae",
        data: [8, 6, 5, 2],
      },
    ],
  };
};
const setChartOptions = () => {
  return {
    maintainAspectRatio: true,
    indexAxis: "y",
    aspectRatio: 1,
    plugins: {
      tooltips: {
        mode: "index",
        intersect: false,
      },
      legend: {
        labels: {
          color: "#333",
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        ticks: {
          color: "#333",
        },
        grid: {
          color: "transparent",
        },
      },
      y: {
        stacked: true,
        ticks: {
          color: "#333",
        },
        grid: {
          color: "#A2A2A2",
        },
      },
    },
  };
};

// When loading methods to Run :
onBeforeMount(() => {
  // get applications
  applicationStore.getApplications();
});
</script>

<template>
  <div>
    <div class="card mt-5 boxShadow cardPavo">
      <h6 class="card-header">
        <div class="float-start">Finance Company Metrics</div>
      </h6>
      <div class="card-body">
        <Chart
          type="bar"
          :data="chartData"
          :options="chartOptions"
          class="h-[30rem]"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-body {
  height: 350px;
}
</style>
