<!-- @format -->

<script setup>
import { ref, computed, onBeforeMount } from "vue";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";
import { useAgencyStore } from "@/stores/agencyStore";
import { useApplicationStore } from "@/stores/applicationStore";

const agencyStore = useAgencyStore();
const agents = ref([]);

// Loading Stores
const applicationStore = useApplicationStore();


onBeforeMount(async () => {

  try {
      await agencyStore.getAgencies();
  } finally {
  }
});



// Get Data from application from store
const agencies = computed(
  () => agencyStore.getAgenciesData
);
// Estado reactivo para la agencia seleccionada
const selectedAgency = ref("");
const agentsForSelectedAgency = ref([]);

// // Computed para obtener los agentes según la agencia seleccionada
// const agentsForSelectedAgency = computed(() => {
//     const agency = agencies.find((a) => a.name === selectedAgency.value);
//     return agency ? agency.agents : [];
// });

// Validation schema
const validationSchema = yup.object({
    agencyInfo: yup.string().required("Agency Name is required"),
    agentInfo: yup.string().required("Agent Name is required"),
});

// Open review and confirm
const openInsured = () => {
  var confirmReviewBtn = document.getElementById("InsuredInfoBtn");
  confirmReviewBtn.click();
};

// On submit handler
const onSubmit = (formData) => {
    const parsedAgencyInfo = JSON.parse(formData.agencyInfo);
    formData.agencyInfo = {
        agency_name: parsedAgencyInfo.agency_name,
        agency_uid: parsedAgencyInfo.agency_uid,
    };
    formData.agentInfo = JSON.parse(formData.agentInfo);
    applicationStore.saveAgencydData(formData);
    openInsured();
   
};


// Función para obtener los agentes de la agencia seleccionada
const fetchAgentsForAgency = async () => {
  if (!selectedAgency.value) {
    agents.value = [];
    return;
  }
  const selectParse = JSON.parse(selectedAgency.value);

  agentsForSelectedAgency.value = selectParse.agents;
};



</script>

<template>
    <div>
        <Form
            @submit="onSubmit"
            :validation-schema="validationSchema"
            autocomplete="off"
        >
            <div class="row">
                <!-- Agency Name -->
                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field
                            as="select"
                            name="agencyInfo"
                            class="form-control"
                            id="agencyInfo"
                            v-model="selectedAgency"
                            @change="fetchAgentsForAgency"
                        >
                            <option value="" disabled>Select Agency</option>
                            <option
                                v-for="agency in agencies"
                                :key="agency.name"
                                :value="JSON.stringify({ agency_uid: agency.agency_uid, agency_name: agency.name, agents: agency.agents })"
                            >
                                {{ agency.name }}
                            </option>
                        </Field>
                        <label for="agencyInfo">
                            <i class="bi bi-building"></i> Agency Name
                        </label>
                        <i class="bi bi-caret-down-fill position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;"></i>
                        <ErrorMessage class="text-danger" name="agencyInfo" />
                    </div>
                </div>

                <!-- Agent Name -->
                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field
                            as="select"
                            name="agentInfo"
                            class="form-control"
                            id="agentInfo"
                        >
                            <option value="" disabled>Select Agent</option>
                            <option
                                v-for="agent in agentsForSelectedAgency"
                                :key="agent.name"
                                :value="JSON.stringify({ agent_email: agent.email, agent_name: agent.name })"
                            >
                                {{ agent.name }}
                            </option>
                        </Field>
                        <label for="agentInfo">
                            <i class="bi bi-person"></i> Agent Name
                        </label>
                        <i class="bi bi-caret-down-fill position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;"></i>
                        <ErrorMessage class="text-danger" name="agentInfo" />
                    </div>
                </div>

                <!-- Submit button -->
                <div class="col text-center">
                    <button
                        type="submit"
                        id="submitApplicationAgency"
                        class="btn btn-primary mt-2"
                    >
                        Save & Continue <i class="bi bi-arrow-bar-down"></i>
                    </button>
                </div>
            </div>
        </Form>
    </div>
</template>
