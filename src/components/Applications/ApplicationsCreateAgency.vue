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
    agencyUid: yup.string().required("Agency Name is required"),
    agentEmail: yup.string().required("Agent Name is required"),
});

// Open review and confirm
const openInsured = () => {
  var confirmReviewBtn = document.getElementById("InsuredInfoBtn");
  confirmReviewBtn.click();
};

// On submit handler
const onSubmit = (formData) => {
    console.log("Form submitted:", formData, );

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

  try {
    // Llama a una función del store o API para obtener los agentes
    agentsForSelectedAgency.value = await agencyStore.getAgentsByAgency(selectParse.agency_uid);
  } catch (error) {
    console.error("Error fetching agents:", error);
    agentsForSelectedAgency.value = [];
  }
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
                            name="agencyUid"
                            class="form-control"
                            id="agencyUid"
                            v-model="selectedAgency"
                            @change="fetchAgentsForAgency"
                        >
                            <option value="" disabled>Select Agency</option>
                            <option
                                v-for="agency in agencies"
                                :key="agency.name"
                                :value="JSON.stringify({ agency_uid: agency.agency_uid, name: agency.name })"
                            >
                                {{ agency.name }}
                            </option>
                        </Field>
                        <label for="agencyUid">
                            <i class="bi bi-building"></i> Agency Name
                        </label>
                        <i class="bi bi-caret-down-fill position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;"></i>
                        <ErrorMessage class="text-danger" name="agencyUid" />
                    </div>
                </div>

                <!-- Agent Name -->
                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field
                            as="select"
                            name="agentEmail"
                            class="form-control"
                            id="agentEmail"
                        >
                            <option value="" disabled>Select Agent</option>
                            <option
                                v-for="agent in agentsForSelectedAgency"
                                :key="agent.name"
                                :value="agent.email"
                            >
                                {{ agent.name }}
                            </option>
                        </Field>
                        <label for="agentEmail">
                            <i class="bi bi-person"></i> Agent Name
                        </label>
                        <i class="bi bi-caret-down-fill position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;"></i>
                        <ErrorMessage class="text-danger" name="agentEmail" />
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
