<script setup>
import { computed, onMounted, ref } from "vue";
import LOBs from "@/assets/json/lob.json";
import { findLOB } from "@/utils/arraySortFind";
import { useApplicationStore } from "@/stores/applicationStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { useRoute } from "vue-router";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import * as yup from "yup";
import router from "@/router";

// Loading Stores
const applicationStore = useApplicationStore();
const lobStore = useLineOfBusinessStore();
const route = useRoute();

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// Get only the LOBs available in the list of policies
const applicationLOBs = computed(() =>
  applicationData.value?.policies
    .filter((policy) => !policy.isEndorsement)
    .map((policy) => policy.lobUid) || []
);

// Get the endorsement UID from route params
const endorsementUid = computed(() => route.params.endorsement_Uid);

// Find the endorsement data
const endorsementData = computed(() => {
  return (
    applicationData.value?.endorsements?.find(
      (endorsement) => endorsement.uid === endorsementUid.value
    ) || null
  );
});

// Store original policies for change detection
const originalPolicies = ref([]);

// Initial form data populated with endorsement policies
const initialData = computed(() => {
  if (endorsementData.value && endorsementData.value.policies) {
    const policies = endorsementData.value.policies.map((policy) => ({
      lobUid: policy.lobUid || "",
      effectiveDate: policy.effectiveDate || "",
      premium: policy.premium || "",
      fees: {
        policyFee: policy.fees?.policyFee?.amount || 0,
        taxStampFee: policy.fees?.taxStampFee?.amount || 0,
        brokerFee: policy.fees?.brokerFee?.amount || 0,
      },
      description: policy.description || "",
    }));
    // Store a deep copy of the initial policies for comparison
    originalPolicies.value = JSON.parse(JSON.stringify(policies));
    return { policies };
  }
  return {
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
});

onMounted(() => {
  lobStore.fetchLobs();
  // Populate selectedLOBs with the LOBs from the endorsement policies
  if (endorsementData.value && endorsementData.value.policies) {
    selectedLOBs.value = endorsementData.value.policies.map((policy, idx) => ({
      field_id: `lob_${idx}`,
      lob: policy.lobUid,
    }));
  }
});

// Array to check for selected LOBs
const selectedLOBs = ref([]);

// Validation and Form schema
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
  let fieldExists = selectedLOBs.value.filter(
    (selectedLOB) => selectedLOB.field_id === $event.target.id
  );

  if (fieldExists.length) {
    let objectIndex = selectedLOBs.value.findIndex(
      (obj) => obj.field_id == $event.target.id
    );
    selectedLOBs.value[objectIndex].lob = $event.target.value;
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

// Deep comparison to check if policies have changed
const havePoliciesChanged = (original, updated) => {
  if (original.length !== updated.length) return true;

  for (let i = 0; i < original.length; i++) {
    const orig = original[i];
    const upd = updated[i];

    if (
      orig.lobUid !== upd.lobUid ||
      orig.effectiveDate !== upd.effectiveDate ||
      orig.premium !== upd.premium ||
      orig.description !== upd.description ||
      orig.fees.policyFee !== upd.fees.policyFee ||
      orig.fees.taxStampFee !== upd.fees.taxStampFee ||
      orig.fees.brokerFee !== upd.fees.brokerFee
    ) {
      return true;
    }
  }
  return false;
};

// Gets form data on submit and post
const onSubmit = async (formData) => {
  // Check if policies have changed
  if (!havePoliciesChanged(originalPolicies.value, formData.policies)) {
    // No changes detected, redirect without API call
    router.push({
      name: "applicationdetails",
      params: { uid: applicationData.value.uid },
    });
    return;
  }

  // Save endorsement information with the endorsement UID
  await applicationStore.updateEndorsement(
    formData.policies,
    applicationData.value.uid,
    endorsementUid.value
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

                <!-- Taxes Fees -->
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
          Update Endorsement(s)
        </button>
      </div>
    </Form>
  </div>
</template>