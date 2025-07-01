<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { APPLICATIONS_PAGE_SIZE, SEARCH_DEBOUNCE_DELAY } from "@/constants/app";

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

watch(selectedStatus, () => {
  filterStatus();
});

// Include voided applications
const includeVoided = ref(props.includeVoided);

// Filter Applications by search term
const filterApplications = () => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    const filters = {}

    if (searchTerm.value.length > 2) {
      filters.search = searchTerm.value.toLowerCase();
    }

    if (selectedStatus.value) {
      filters.status = selectedStatus.value;
    }

    emit("updateFilters", filters);
    emit('updateLimit', APPLICATIONS_PAGE_SIZE);
  }, SEARCH_DEBOUNCE_DELAY);
};

// Filter Applications by search term
const filterStatus = () => { 
  const filters = {};

  if (searchTerm.value.length > 2) {
    filters.search = searchTerm.value.toLowerCase();
  }

  if (selectedStatus.value) {
      filters.status = selectedStatus.value;
  }
  
  emit("updateFilters", filters);
  emit('updateLimit', APPLICATIONS_PAGE_SIZE);
};

// Unique Status Text
const uniqueStatusText = computed(() => {
  const uniqueLabels = new Set(); // Use a Set to store unique labels
  const uniqueStatuses = {}; // Object to store statuses with unique labels

  Object.keys(props.statusText).forEach((status) => {
    const label = props.statusText[status];

    // Remove duplicate labels
    if (!uniqueLabels.has(label)) {
      uniqueLabels.add(label); // Add label to Set to ensure uniqueness
      uniqueStatuses[status] = label; // Add status to the result object
    }
  });

  return uniqueStatuses;
});

// Emit includeVoided change
const emit = defineEmits(['updateLimit', 'updateFilters', "updateIncludeVoided"]);

const toggleIncludeVoided = () => {
  const filters = {};

  if (searchTerm.value.length > 2) {
    filters.search = searchTerm.value.toLowerCase();
  }

  if (selectedStatus.value) {
      filters.status = selectedStatus.value;
  }

  emit("updateIncludeVoided", includeVoided.value);
  emit("updateFilters", filters);
  emit('updateLimit', APPLICATIONS_PAGE_SIZE);

  applicationStore.getApplicationsPortal(0, filters, APPLICATIONS_PAGE_SIZE, true, true);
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
      <select class="form-select" v-model="selectedStatus">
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
