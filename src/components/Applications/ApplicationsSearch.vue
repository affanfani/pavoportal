<script setup>
import { ref, computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Applications
const allApplications = computed(() => applicationStore.getAllApplicationsData);

// Search Term empty
const searchTerm = ref("");

// Filter Applications by search term
const filteredApplications = () => {
  // If search term is empty return Null for all applications
  if (!searchTerm.value.length === 0) {
    return null;
  }
  // else filter applications by search term
  applicationStore.allApplicationsSearch = allApplications.value.filter(
    (application) =>
      application.insuredName
        .toLowerCase()
        .includes(searchTerm.value.toLowerCase())
  );
};
</script>

<template>
  <div>
    <input
      class="form-control mt-2 mb-4"
      @input="filteredApplications()"
      type="text"
      v-model="searchTerm"
      placeholder="Search Insured..."
    />
  </div>
</template>
