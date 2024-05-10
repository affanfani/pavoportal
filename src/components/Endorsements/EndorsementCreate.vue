<script setup>
import LOBs from "@/assets/json/lob.json";
import { sortLOBs } from "@/utils/arraySort";
import { useApplicationStore } from "@/stores/applicationStore";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import { useRoute } from "vue-router";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// load route data
const route = useRoute();

// Initial Structure data
const initialData = {
  policies: [
    {
      lob: "",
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
        lob: yup.string().required().label("Coverage Type"),
        effectiveDate: yup.string().required().label("Policy Effective Date"),
        premium: yup.number().required().label("Policy Premium"),
        fees: yup.object({
          policyFee: yup.number().required().label("Policy Fees"),
          taxStampFee: yup.number().required().label("Taxes"),
          brokerFee: yup.number().required().label("Broker Fees"),
        }),
        description: yup.string().required().label("Description"),
      })
    )
    .strict(),
});

// Gets form data on submit and post
function onSubmit(formData) {
  // Save insured information
  applicationStore.createEndorsement(formData.policies, route.params.uid);
}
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
                  <small class="text-white">Remove</small>
                </div>
              </div>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      :name="`policies[${idx}].lob`"
                      :id="`lob_${idx}`"
                      class="form-select"
                      as="select"
                    >
                      <option
                        v-for="(option, key) in sortLOBs(LOBs)"
                        :key="key"
                        :value="option.lob_name"
                      >
                        {{ option.lob_name }}
                      </option>
                    </Field>
                    <label :for="`lob_${idx}`">Coverage Type</label>
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].lob`"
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
        <div class="row">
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
          Save & Review <i class="bi bi-arrow-bar-down"></i>
        </button>
      </div>
    </Form>
  </div>
</template>
