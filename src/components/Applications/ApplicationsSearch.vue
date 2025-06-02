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
const props = defineProps(["statusText", "includeVoided"]);

// Selected status to filter
const selectedStatus = ref("");

// Include voided applications
const includeVoided = ref(props.includeVoided);

// Filter Applications by search term
const filterApplications = () => {
  const filters = {};

  // If search term is empty return Null for all applications
  if (!searchTerm.value.length === 0) {
    return null;
  }

  // Filter applications by search term
  applicationStore.allApplicationsSearch = allApplications.value.filter(
    (application) =>
      application.insuredName
        .toLowerCase()
        .includes(searchTerm.value.toLowerCase()) &&
      (includeVoided.value || !application.status.includes('void')) &&
      (selectedStatus.value ? application.status.includes(selectedStatus.value) : true) 
  );

  // If search term is less than 2 and status is empty
  if (searchTerm.value.length <= 2 && selectedStatus.value === "") {
    return null;
  }

  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    // Get search term and status for filtering
    searchTerm.value.length > 2 &&
      (filters.search = searchTerm.value.toLowerCase());
    // Get selected status for filtering
    selectedStatus.value != "" && (filters.status = selectedStatus.value);

    applicationStore.getFilteredApplications(0, filters);
  }, 1600); // 1.6 seconds delay
};


// Filter Applications by search term
const filterStatus = () => {
  const filters = {};

  console.log("Selected Status: ", selectedStatus.value);

  // If search term is less than 2 and status is empty
  if (selectedStatus.value !== "") {
    filters.status = selectedStatus.value
  }

  applicationStore.getFilteredApplications(0, filters)
};

// Unique Status Text
const uniqueStatusText = computed(() => {
  const uniqueLabels = new Set(); // Use a Set to store unique labels
  const uniqueStatuses = {}; // Object to store statuses with unique labels

  Object.keys(props.statusText).forEach((status) => {
    const label = props.statusText[status];

    // Remove Select Quote from the list
    if (label === "Select Quote") {
      return;
    }

    // Remove duplicate labels
    if (!uniqueLabels.has(label)) {
      uniqueLabels.add(label); // Add label to Set to ensure uniqueness
      uniqueStatuses[status] = label; // Add status to the result object
    }
  });

  return uniqueStatuses;
});

// Emit includeVoided change
const emit = defineEmits(["updateIncludeVoided"]);
const toggleIncludeVoided = () => {
  emit("updateIncludeVoided", includeVoided.value);
};

// Clear search term on mounted
onMounted(() => {
  // Do nothing if applcationsSearch is not null
  if (applicationStore.allApplicationsSearch !== null) {
    filterApplications();
  }
});
</script>

<template>


  <div class="row mt-2">
    <div class="col-md-6">
      <input class="form-control mb-4" @input="filterApplications()" type="text" v-model="searchTerm"
        placeholder="Search Insured..." />
    </div>
    <div class="col-md-4">
      <select class="form-select" @change="filterStatus()" v-model="selectedStatus">
        <option value="">Status</option>
        <option v-for="(label, status, index) in uniqueStatusText" :key="index" :value="status">
          {{ label }}
        </option>
      </select>
    </div>
    <!-- Checkbox for Voided Status -->
    <div class="col-md-2 my-2">
      <label class="form-check-label">
        <input type="checkbox" class="form-check-input" v-model="includeVoided" @change="toggleIncludeVoided" />
        Include voided
      </label>
    </div>
  </div>
  
</template>
