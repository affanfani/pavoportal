<script setup>
import { onBeforeMount, ref } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import Chart from "primevue/chart";
import GenericLoader from "../Loaders/GenericLoader.vue";

const applicationStore = useApplicationStore();
const loading = ref(true);

const setChartOptions = () => {
  return {
    maintainAspectRatio: true,
    indexAxis: "y",
    aspectRatio: 1.3,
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

const chartOptions = ref(setChartOptions());

const setChartData = (data) => {
  if (!data) return null;

  const labels = Object.keys(data);
  const activeData = labels.map((label) => data[label][0]);
  const pendingCancelationData = labels.map((label) => data[label][1]);
  const canceledData = labels.map((label) => data[label][2]);

  return {
    labels: labels,
    datasets: [
      {
        type: "bar",
        label: "Active",
        backgroundColor: "#006269",
        data: activeData,
      },
      {
        type: "bar",
        label: "Pending Cancelation",
        backgroundColor: "#ffe281",
        data: pendingCancelationData,
      },
      {
        type: "bar",
        label: "Canceled",
        backgroundColor: "#00a0ae",
        data: canceledData,
      },
    ],
  };
};

const chartData = ref(null);

const fetchFinanceCompanyStats = async () => {
  await applicationStore.getFinanceCompanyStats();
  chartData.value = setChartData(applicationStore.allFinanceCompaniesStats);
  loading.value = false;
};

onBeforeMount(() => {
  fetchFinanceCompanyStats();
});
</script>

<template>
  <div>
    <div class="card mt-5 boxShadow cardPavo">
      <h6 class="card-header">
        <div class="float-start">Finance Company Metrics</div>
      </h6>
      <div class="card-body">
        <template v-if="loading">
          <GenericLoader
            logoHeight="50vh"
            loadingText="Getting Finance Stats..."
          />
        </template>
        <template v-else>
          <Chart
            type="bar"
            :data="chartData"
            :options="chartOptions"
            class="h-[30rem]"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-body {
  height: 350px;
}
@media (max-width: 992px) {
  .card-body {
    height: auto;
  }
}
</style>
