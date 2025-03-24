<script setup>
import { computed, onMounted, ref } from "vue";
import LOBs from "@/assets/json/lob.json";
import { findLOB } from "@/utils/arraySortFind";
import { useApplicationStore } from "@/stores/applicationStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import * as yup from "yup";
import router from "@/router";

// Loading Stores
const applicationStore = useApplicationStore();
const lobStore = useLineOfBusinessStore();

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// Get only the LOBs available in the list of policies
const applicationLOBs = applicationData.value.policies
  .filter((policy) => !policy.isEndorsement)
  .map((policy) => policy.lobUid);

// Array to check for selected LOBs
const selectedLOBs = ref([]);

onMounted(() => {
  lobStore.fetchLobs();
});

// Initial Structure data
const initialData = {
  policies: [
    {
      lobUid: "",
      effectiveDate: "",
      premium: "",
      fees: {
        policyFee: 0,
        taxStampFee: 0,
        brokerFee: 0,
      },
      description: "",
    },
  ],
};

// validation and Form scheme
const schema = yup.object().shape({
  policies: yup
    .array()
    .of(
      yup.object().shape({
        lobUid: yup.string().required("Please select the coverage type").label("Coverage Type"),
        effectiveDate: yup.string().required("Please select a date.").label("Policy Effective Date"),
        premium: yup.number().required().label("Policy Premium").typeError("Please enter premium"),
        fees: yup.object({
          policyFee: yup.number().required().label("Policy Fees").typeError("Please enter a policy fee"),
          taxStampFee: yup.number().required().label("Taxes").typeError("Please enter tax"),
          brokerFee: yup.number().required().label("Broker Fees").typeError("Please enter broker fees"),
        }),
        description: yup.string().required().label("Description"),
      })
    )
    .strict(),
});

// Update array of selected LOBs
const updateLobs = ($event) => {
  // Check if the select has an existing value inside the array
  let fieldExists = selectedLOBs.value.filter(
    (selectedLOB) => selectedLOB.field_id === $event.target.id
  );

  // If the select already has an existing value inside the array then we replace that value
  if (fieldExists.length) {
    // Find the index of the selected lob in the array and replace the value
    let objectIndex = selectedLOBs.value.findIndex(
      (obj) => obj.field_id == $event.target.id
    );
    selectedLOBs.value[objectIndex].lob = $event.target.value;

    // If the select doesn't have an existing value inside the array we add a new one for that select
  } else {
    selectedLOBs.value.push({
      field_id: $event.target.id,
      lob: $event.target.value,
    });
  }
};

// Check if the lob has already been selected in another select
const lobIsSelected = (lob, fieldId) => {
  return selectedLOBs.value.filter(
    (selectedLOB) =>
      selectedLOB.field_id != "lob_" + fieldId && selectedLOB.lob === lob
  );
};

// Remove the lob from the array of selected lobs when the endorsement is removed from the list
const removeLob = (fieldId) => {
  let objectIndex = selectedLOBs.value.findIndex(
    (obj) => obj.field_id == "lob_" + fieldId
  );
  selectedLOBs.value.splice(objectIndex, 1);
};

// Gets form data on submit and post
const onSubmit = async (formData) => {
  // Save insured information
  await applicationStore.createEndorsement(
    formData.policies,
    applicationData.value.uid
  );
  router.push({
    name: "applicationdetails",
    params: { uid: applicationData.value.uid },
  });
};
</script>

<template>
  <div>
    <Form
      @submit="onSubmit"
      :initial-values="initialData"
      :validation-schema="schema"
    >
      <FieldArray name="policies" v-slot="{ fields, push, remove }">
        <fieldset
          class="InputGroup"
          v-for="(field, idx) in fields"
          :key="field.key"
        >
          <div class="card mb-4 cardPavo">
            <div class="card-header">
              <div class="float-start">Endorsement</div>
              <div class="float-end">
                <div
                  class="btn-link clickable"
                  v-if="idx > 0"
                  @click="remove(idx)"
                >
                  <small class="text-white" @click="removeLob(idx)"
                    >Remove</small
                  >
                </div>
              </div>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      :name="`policies[${idx}].lobUid`"
                      :id="`lob_${idx}`"
                      class="form-select"
                      as="select"
                      @change="updateLobs($event)"
                    >
                      <template
                        v-for="(lobUid, key) in applicationLOBs"
                        :key="key"
                      >
                        <option
                          :value="lobUid"
                          v-if="!lobIsSelected(lobUid, idx).length"
                        >
                          {{ findLOB(lineOfBusiness, lobUid) }}
                        </option>
                      </template>
                    </Field>
                    <label :for="`lob_${idx}`">Coverage Type</label>
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].lobUid`"
                    />
                  </div>
                </div>

                <!-- Policy Effective Date -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      type="date"
                      :name="`policies[${idx}].effectiveDate`"
                      :id="`effectiveDate_${idx}`"
                      class="form-control"
                      placeholder
                    />
                    <label :for="`effectiveDate_${idx}`"
                      >Policy Effective Date</label
                    >
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].effectiveDate`"
                    />
                  </div>
                </div>

                <!-- Policy Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].fees.policyFee`"
                        :id="`policyFee_${idx}`"
                        class="form-control"
                        placeholder
                      />
                      <label :for="`policyFee_${idx}`">Policy Fees</label>
                    </div>
                  </div>
                  <ErrorMessage
                    class="text-danger"
                    :name="`policies[${idx}].fees.policyFee`"
                  />
                </div>

                <!-- Premium -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].premium`"
                        :id="`premium_${idx}`"
                        class="form-control"
                        placeholder
                      />
                      <label :for="`premium_${idx}`">Premium</label>
                    </div>
                  </div>
                  <ErrorMessage
                    class="text-danger"
                    :name="`policies[${idx}].premium`"
                  />
                </div>

                <!--  Taxes Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].fees.taxStampFee`"
                        :id="`taxStampFee_${idx}`"
                        class="form-control"
                        placeholder
                      />
                      <label :for="`taxStampFee_${idx}`">Taxes</label>
                    </div>
                  </div>
                  <ErrorMessage
                    class="text-danger"
                    :name="`policies[${idx}].fees.taxStampFee`"
                  />
                </div>

                <!-- Broker Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].fees.brokerFee`"
                        :id="`brokerFee_${idx}`"
                        class="form-control"
                        placeholder
                      />
                      <label :for="`brokerFee_${idx}`">Broker Fees</label>
                    </div>
                  </div>
                  <ErrorMessage
                    class="text-danger"
                    :name="`policies[${idx}].fees.brokerFee`"
                  />
                </div>

                <!-- Policy Description -->
                <div class="col-lg-12">
                  <div class="form-floating mb-3">
                    <Field
                      as="textarea"
                      :name="`policies[${idx}].description`"
                      :id="`description_${idx}`"
                      class="form-control"
                      placeholder
                    />
                    <label :for="`description_${idx}`">Description</label>
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].description`"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>
        <div class="row" v-if="fields.length < applicationLOBs.length">
          <button type="button" class="btn btn-link mb-3" @click="push({})">
            + Add Endorsement for Another Coverage
          </button>
        </div>
      </FieldArray>

      <!-- Submit button -->
      <div class="col text-center">
        <button
          type="submit"
          id="submitApplicationEndorsement"
          class="btn btn-primary mt-2"
        >
          Create Endorsement(s)
        </button>
      </div>
    </Form>
  </div>
</template>
