<script setup>
import { ref, computed, onMounted } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Applications
const allApplications = computed(() => applicationStore.getAllApplicationsData);

// Search Term empty
const searchTerm = ref("");

// Debounce Timeout
let debounceTimeout = null;

// getting props
const props = defineProps(["statusText"]);

// Selected status to filter
const selectedStatus = ref("");

// Filter Applications by search term
const filteredApplications = () => {
  const filters = {};

  // If search term is empty return Null for all applications
  if (!searchTerm.value.length === 0) {
    return null;
  }

  // else filter applications by search term
  applicationStore.allApplicationsSearch = allApplications.value.filter(
    (application) =>
      application.insuredName
        .toLowerCase()
        .includes(searchTerm.value.toLowerCase()) &&
      application.status.includes(selectedStatus.value)
  );

  // Make call to DB if search term is greater than 2
  // if (searchTerm.value.length > 2) {
  //   clearTimeout(debounceTimeout);
  //   debounceTimeout = setTimeout(() => {
  //     searchTerm.value != "" &&
  //       (filters.search = searchTerm.value.toLowerCase());
  //     applicationStore.getFilteredApplications(0, 100, false, filters);
  //   }, 2000); // 2 seconds delay
  // }
};

const uniqueStatusText = computed(() => {
  const uniqueLabels = new Set(); // Use a Set to store unique labels
  const uniqueStatuses = {}; // Object to store statuses with unique labels

  Object.keys(props.statusText).forEach((status) => {
    const label = props.statusText[status];
    if (!uniqueLabels.has(label)) {
      uniqueLabels.add(label); // Add label to Set to ensure uniqueness
      uniqueStatuses[status] = label; // Add status to the result object
    }
  });

  return uniqueStatuses;
});

// Clear search term on mounted
onMounted(() => {
  // Do nothing if applcationsSearch is not null
  if (applicationStore.allApplicationsSearch !== null) {
    filteredApplications();
  }
});
</script>

<template>
  <div class="row mt-2">
    <div class="col-md-8">
      <input
        class="form-control mb-4"
        @input="filteredApplications()"
        type="text"
        v-model="searchTerm"
        placeholder="Search Insured..."
      />
    </div>
    <div class="col-md-4">
      <select
        class="form-select"
        @change="filteredApplications()"
        v-model="selectedStatus"
      >
        <option value="">Status</option>
        <option
          v-for="(label, status, index) in uniqueStatusText"
          :key="index"
          :value="status"
        >
          {{ label }}
        </option>
      </select>
    </div>
  </div>
</template>
