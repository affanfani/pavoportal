<script setup>
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import Intermediaries from "@/assets/json/intermediaries.json";
import { computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";

const applicationsStore = useApplicationStore();

const currentApplication = computed(
  () => applicationsStore.getCurrentApplicationData
);

const daysToCancel = [10, 15, 20, 30, 40, 50, 60];

const validationSchema = toTypedSchema(
  zod.object({
    coverageType: zod.string().min(4),
    policyEffectiveDate: zod.string().min(5),
    policyTerm: zod.string().min(1),
    policyPremium: zod.number().min(1),
    taxes: zod.number().min(1),
    policyFees: zod.string().min(1),
    insuranceCompany: zod.string().min(1),
    wholesalerOrGeneralAgent: zod.string().min(1),
    brokerFees: zod.string().min(1),
    daysToCancel: zod.string().min(1),
    miniumEarnedPremium: zod.string().min(1),
  })
);

const handleAddPolicy = () => {
  //Code goes here
};
// Gets form data son submit and post
const onSubmit = (formData) => {};
</script>

<template>
  <div>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <div class="row">
        <!-- Coverage Type -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              name="coverageType"
              as="select"
              class="form-select"
              id="coverageType"
            >
              <option
                v-for="(option, key) in LOBs"
                :key="key"
                :value="option.lob_uid"
              >
                {{ option.lob_name }}
              </option>
            </Field>
            <label for="coverageType">Coverage Type</label>
            <ErrorMessage class="text-danger" name="coverageType" />
          </div>
        </div>

        <!-- Policy Effective Date -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              type="date"
              name="policyEffectiveDate"
              class="form-control"
              id="policyEffectiveDate"
              placeholder
            />
            <label for="policyEffectiveDate">Policy Effective Date</label>
            <ErrorMessage class="text-danger" name="policyEffectiveDate" />
          </div>
        </div>

        <!-- Policy Term Months -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              type="number"
              name="policyTerm"
              class="form-control"
              id="policyTerm"
              placeholder
            />
            <label for="policyTerm">Policy Terms in Months</label>
            <ErrorMessage class="text-danger" name="policyTerm" />
          </div>
        </div>

        <!-- Policy Premium -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policyPremium"
                class="form-control"
                id="policyPremium"
                placeholder
              />
              <label for="policyPremium">Policy Premium</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policyPremium" />
        </div>

        <!-- Policy Taxes -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="taxes"
                class="form-control"
                id="taxes"
                placeholder
              />
              <label for="taxes">Taxes</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="taxes" />
        </div>

        <!-- Policy Fees -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="policyFees"
                class="form-control"
                id="policyFees"
                placeholder
              />
              <label for="policyFees">Policy Fees</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="policyFees" />
        </div>

        <!-- Insurance Company -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              name="insuranceCompany"
              as="select"
              class="form-select"
              id="insuranceCompany"
            >
              <option
                v-for="(option, key) in Carriers"
                :key="key"
                :value="option.carrier_uid"
              >
                {{ option.carrier_name }}
              </option>
            </Field>
            <label for="insuranceCompany">Insurance Company</label>
            <ErrorMessage class="text-danger" name="insuranceCompany" />
          </div>
        </div>

        <!-- Wholesaler Or General Agent -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              name="wholesalerOrGeneralAgent"
              as="select"
              class="form-select"
              id="wholesalerAgent"
            >
              <option
                v-for="(option, key) in Intermediaries"
                :key="key"
                :value="option.intermediary_uid"
              >
                {{ option.intermediary_name }}
              </option>
            </Field>
            <label for="wholesalerAgent">Wholesaler Or General Agent</label>
            <ErrorMessage class="text-danger" name="wholesalerOrGeneralAgent" />
          </div>
        </div>

        <!-- Broker Fees -->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <span class="input-group-text">$</span>
            <div class="form-floating">
              <Field
                type="number"
                name="brokerFees"
                class="form-control"
                id="brokerFees"
                placeholder
              />
              <label for="brokerFees">Broker Fees</label>
            </div>
          </div>
          <ErrorMessage class="text-danger" name="brokerFees" />
        </div>

        <!-- Days to Cancel -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              name="daysToCancel"
              as="select"
              class="form-select"
              id="daysToCancel"
            >
              <option
                v-for="(option, key) in daysToCancel"
                :key="key"
                :value="option"
              >
                {{ option }}
              </option>
            </Field>
            <label for="daysToCancel">Days to Cancel</label>
            <ErrorMessage class="text-danger" name="daysToCancel" />
          </div>
        </div>

        <!-- Minimum Earned Premium-->
        <div class="col-lg-4 mb-3">
          <div class="input-group">
            <div class="form-floating">
              <Field
                type="number"
                name="miniumEarnedPremium"
                class="form-control"
                id="miniumEarnedPremium"
                placeholder
              />
              <label for="miniumEarnedPremium">Minimum Earned Premium</label>
            </div>
            <span class="input-group-text">%</span>
          </div>
          <ErrorMessage class="text-danger" name="miniumEarnedPremium" />
        </div>

        <div class="col-lg-4">
          <div class="mb-3">
            <p>Does the policy have?</p>
            <label for="auditablePolicy">
              <Field
                type="checkbox"
                name="auditablePolicy"
                class="form-check-input"
                id="auditablePolicy"
              />
              Auditable Policy </label
            ><br />
            <label for="shortRateCancellation">
              <Field
                type="checkbox"
                name="shortRateCancellation"
                class="form-check-input"
                id="shortRateCancellation"
              />
              Short Rate Cancellation </label
            ><br />
            <label for="pucDotAutoFilling">
              <Field
                type="checkbox"
                name="pucDotAutoFilling"
                class="form-check-input"
                id="pucDotAutoFilling"
              />
              PUC or DOT Auto Filling
            </label>
          </div>
        </div>
      </div>
      <div class="row">
        <button
          type="button"
          class="btn btn-link my-4"
          @click="handleAddPolicy()"
        >
          + Add Another Policy
        </button>
        <!-- Submit button -->
        <div class="col text-center">
          <button
            data-bs-toggle="collapse"
            data-bs-target="#collapseThree"
            aria-expanded="false"
            aria-controls="collapseThree"
            type="submit"
            class="btn btn-primary mt-2"
          >
            Confirm and Get Quotes
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>
