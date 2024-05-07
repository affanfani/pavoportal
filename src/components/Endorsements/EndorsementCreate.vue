<script setup>
import LOBs from "@/assets/json/lob.json";
import { sortLOBs } from "@/utils/arraySort";
import { useApplicationStore } from "@/stores/applicationStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// validation and Form scheme
const validationSchema = yup.object({
  policies: yup.object({
    lob: yup.string().required("Required"),
    effectiveDate: yup.string().required("Required"),
    premium: yup.number().required("Required"),
    fees: yup.object({
      policyFee: yup.number().required().label("Policy Fees"),
      taxStampFee: yup.number().required().label("Taxes"),
      brokerFee: yup.number().required().label("Broker Fees"),
    }),
    description: yup.string().required("Required"),
  }),
});

// Gets form data on submit and post
function onSubmit(formData) {
  // Save insured information
  applicationStore.saveEndorsement(formData.policies);
}
</script>

<template>
  <div>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <div class="row">
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field name="policies.lob" id="lob" class="form-select" as="select">
              <option
                v-for="(option, key) in sortLOBs(LOBs)"
                :key="key"
                :value="option.lob_name"
              >
                {{ option.lob_name }}
              </option>
            </Field>
            <label for="lob">Coverage Type</label>
            <ErrorMessage class="text-danger" name="policies.lob" />
          </div>
        </div>

        <!-- Policy Effective Date -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              type="date"
              name="policies.effectiveDate"
              id="effectiveDate"
              class="form-control"
              placeholder
            />
            <label for="effectiveDate">Policy Effective Date</label>
            <ErrorMessage class="text-danger" name="policies.effectiveDate" />
          </div>
        </div>

        <!-- Policy Fees -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policies.fees.policyFee"
                id="policyFee"
                class="form-control"
                placeholder
              />
              <label for="policyFee">Policy Fees</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policies.fees.policyFee" />
        </div>

        <!-- Policy Premium -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policies.premium"
                id="premium"
                class="form-control"
                placeholder
              />
              <label for="premium">Premium</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policies.premium" />
        </div>

        <!--  Taxes Fees -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policies.fees.taxStampFee"
                id="taxStampFee"
                class="form-control"
                placeholder
              />
              <label for="taxStampFee">Taxes</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policies.fees.taxStampFee" />
        </div>

        <!-- Broker Fees -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policies.fees.brokerFee"
                id="brokerFee"
                class="form-control"
                placeholder
              />
              <label for="brokerFee">Broker Fees</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policies.fees.brokerFee" />
        </div>

        <!-- Policy Description -->
        <div class="col-lg-12">
          <div class="form-floating mb-3">
            <Field
              as="textarea"
              name="policies.description"
              id="description"
              class="form-control"
              placeholder
            />
            <label for="description">Description</label>
            <ErrorMessage class="text-danger" name="policies.description" />
          </div>
        </div>
      </div>

      <!-- Submit button -->
      <div class="col text-center">
        <button type="submit" class="btn btn-primary mt-2">
          Add Endorsement for Another Coverage
        </button>
      </div>
    </Form>
  </div>
</template>
