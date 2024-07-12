<script setup>
import { onBeforeMount, onMounted, ref } from "vue";
import Chart from "primevue/chart";

// Get the latest 6 months
const last6Month = () => {
  const months = [];
  const date = new Date();

  for (let i = 0; i < 6; i++) {
    date.setMonth(date.getMonth() - 1);
    const monthName = date.toLocaleString("default", { month: "short" });
    months.push(monthName);
  }

  return months.reverse();
};

const chartData = ref();

const setChartData = () => {
  return {
    labels: last6Month(),
    datasets: [
      {
        label: "Active",
        data: [2, 6, 10, 12, 8, 15],
        fill: false,
        borderColor: "#00a0ae",
        backgroundColor: "#00a0ae",
        tension: 0,
      },
      {
        label: "Pending Cancelation",
        data: [0, 5, 8, 12, 15, 10],
        fill: false,
        borderColor: "#ffe281",
        backgroundColor: "#ffe281",
        tension: 0,
      },
      {
        label: "Canceled",
        data: [0, 3, 8, 10, 12, 6],
        fill: false,
        borderColor: "red",
        backgroundColor: "red",
        tension: 0,
      },
      {
        label: "Late Payment",
        data: [3, 5, 2, 12, 9, 3],
        fill: false,
        borderColor: "purple",
        backgroundColor: "purple",
        tension: 0,
      },
    ],
  };
};

// When loading methods to Run :
onBeforeMount(() => {
  chartData.value = setChartData();
});
</script>

<template>
  <div>
    <div class="card mt-5 boxShadow cardPavo">
      <h6 class="card-header">
        <div class="float-start">Month over Month Activity</div>
      </h6>
      <div class="card-body">
        <Chart type="line" :data="chartData" class="h-[30rem] mt-4" />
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
