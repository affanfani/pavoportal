<!-- @format -->

<script setup>
import { ref, computed, onBeforeMount } from "vue";
import { useAgencyStore } from "@/stores/agencyStore";
import { useApplicationStore } from "@/stores/applicationStore";
import { useAuthStore } from "@/stores/authStore";

import Multiselect from 'vue-multiselect'



const agencyStore = useAgencyStore();
const agents = ref([]);

// Loading Stores
const applicationStore = useApplicationStore();
const authStore = useAuthStore();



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

    if (authStore.user.agencyFeatureFlag === 'policy_ocr' && authStore.user.agencyFeatureStatus === 1){
        var confirmReviewBtn = document.getElementById("UploadPolicyDocsBtn");
    }
    else
    {
        var confirmReviewBtn = document.getElementById("InsuredInfoBtn");

    }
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



</script>

<template>
    <div>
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
    </div>
</template>
