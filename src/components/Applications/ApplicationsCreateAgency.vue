<!-- @format -->

<script setup>
import { ref, computed, onBeforeMount } from "vue";
import { useAgencyStore } from "@/stores/agencyStore";
import { useApplicationStore } from "@/stores/applicationStore";
import Multiselect from 'vue-multiselect'
import DocumentUploadExtract from "./DocumentUploadExtract.vue";
import Button from "primevue/button";


const agencyStore = useAgencyStore();
const agents = ref([]);

// Loading Stores
const applicationStore = useApplicationStore();

// Document upload
const showDocumentUpload = ref(false);


onBeforeMount(async () => {
      await agencyStore.getAgencies();
});



// Get Data from application from store
const agencies = computed(
  () => agencyStore.getAgenciesData
);
// Estado reactivo para la agencia seleccionada
const selectedAgency = ref([]);
const agentsForSelectedAgency = ref([]);
const selectedAgent = ref(null); // Declarar selectedAgent



// Open review and confirm
const openInsured = () => {
  var confirmReviewBtn = document.getElementById("InsuredInfoBtn");
  confirmReviewBtn.click();
};

// On submit handler
const onSubmit = () => {
    const saveAgencydData = {
        agencyInfo:  {agency_name: selectedAgency.value.name, agency_uid: selectedAgency.value.agency_uid},
        agentInfo: {agent_name: selectedAgent.value.name, agent_email: selectedAgent.value.email},
    }
    applicationStore.saveAgencydData(saveAgencydData);


    if (selectedAgency.value && selectedAgent.value) {
        openInsured();
    } else {
        console.error("Agency and Agent fields cannot be empty.");
    }
   
};


// Función para obtener los agentes de la agencia seleccionada
const fetchAgentsForAgency = async () => {
  if (!selectedAgency.value) {
    agents.value = [];
    return;
  }
  selectedAgent.value = null; // Reset selected agent when agency changes

  agentsForSelectedAgency.value = selectedAgency.value.agents;
};

// Handle extraction complete
const handleExtractionComplete = (extractionData) => {
  if (!extractionData || !extractionData.portal_data) return;
  
  // Store extracted data in application store for later use
  applicationStore.setExtractedData(extractionData);
  
  // If agency was extracted, try to find matching agency
  if (extractionData.portal_data.agency && extractionData.portal_data.agency.name) {
    const matchingAgency = agencies.value.find(agency => 
      agency.name.toLowerCase() === extractionData.portal_data.agency.name.toLowerCase()
    );
    
    if (matchingAgency) {
      selectedAgency.value = matchingAgency;
      fetchAgentsForAgency();
    }
  }
  
  // Close upload dialog
  showDocumentUpload.value = false;
  
  // Show success message (you might have a toast store)
  console.log("Document extraction complete. Form data will be auto-filled in subsequent steps.");
};



</script>

<template>
    <div>
        <!-- Document Upload Button -->
        <div class="row mb-3">
            <div class="col text-center">
                <Button 
                    label="Upload Insurance Document" 
                    icon="bi bi-file-earmark-arrow-up"
                    @click="showDocumentUpload = true"
                    class="p-button-outlined"
                    severity="info"
                />
                <p class="text-muted mt-2">
                    Upload a quote or policy PDF to auto-fill form data
                </p>
            </div>
        </div>
        
        <hr class="my-4" />
        
        <div class="row">

                <!-- Agency Name -->
            <div class="col-lg-6">
                <div class="form-floating mb-3">
                    <multiselect
                        v-model="selectedAgency"
                        :options="agencies"
                        :searchable="true"
                        :close-on-select="true"
                        :clear-on-select="true"
                        :label="'name'"
                        :track-by="'agency_uid'"
                        placeholder="Select Agency"
                        @select="fetchAgentsForAgency"
                    />
                    <div v-if="!selectedAgency || selectedAgency.length === 0" class="text-danger">
                    Agency selection is required.
                    </div>
                </div>
            </div>

                <!-- Agent Name -->
            <div class="col-lg-6">
                <div class="form-floating mb-3">
                    <!-- Multiselect for Agents -->
                    <multiselect
                        v-model="selectedAgent"
                        :options="agentsForSelectedAgency"
                        :searchable="true"
                        :close-on-select="true"
                        :clear-on-select="true"
                        :label="'name'"
                        :track-by="'email'"
                        placeholder="Select Agent"
                        class="pl-4"
                    />
                    <div v-if="!selectedAgent || selectedAgent.length === 0" class="text-danger">
                    Agent selection is required.
                    </div>
                </div>
                
            </div>

            <!-- Submit button -->
            <div class="col text-center">
                <button
                    type="submit"
                    id="submitApplicationAgency"
                    class="btn btn-primary mt-2"
                 @click="onSubmit()"
                >
                   
                    Save & Continue <i class="bi bi-arrow-bar-down"></i>
                </button>
            </div>
        </div>
        
        <!-- Document Upload Dialog -->
        <DocumentUploadExtract 
            v-if="showDocumentUpload"
            @extraction-complete="handleExtractionComplete"
            @close="showDocumentUpload = false"
        />
    </div>
</template>
