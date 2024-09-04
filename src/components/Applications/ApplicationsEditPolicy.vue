<!-- @format -->

<script setup>
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import {
  sortLOBs,
  sortCarriers,
} from "@/utils/arraySortFind";
import { computed, onMounted, ref } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useApplicationStore } from "@/stores/applicationStore";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import axios from 'axios';
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// Get application data
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);

// Main Const
const daysToCancel = [10, 15, 20, 30, 40, 50, 60];

const intermediaries = ref([]);

const authStore = useAuthStore();
const authToken = authStore.getAuthToken;

// Function to fetch intermediaries from the API
async function fetchIntermediaries() {
  try {
    const response = await axios.get(import.meta.env.VITE_PAVO_API_URL + '/api/v1/intermediary/list', {
      params: {
        limit: 1000,
        offset: 0,
      },
      headers: {
        Authorization: "Bearer " + authToken,
      },
    });
    intermediaries.value = response.data;
  } catch (error) {
    console.error("Failed to fetch intermediaries:", error);
  }
}
// Fetch intermediaries on component mount
onMounted(fetchIntermediaries);

// validation and Form scheme
const schema = yup.object().shape({
  policies: yup
    .array()
    .of(
      yup.object().shape({
        lobUid: yup.string().required().label("Coverage Type"),
        effectiveDate: yup.string().required().label("Policy Effective Date"),
        policyTerm: yup.number().required().min(1).label("Policy Term"),
        premium: yup.number().required().label("Policy Premium"),
        carrierUid: yup.string().required().label("Insurance Company"),
        intermediaryUid: yup
          .string()
          .required()
          .label("Wholesaler Or General Agent"),
        fees: yup.object({
          policyFee: yup.number().required().label("Policy Fees"),
          taxStampFee: yup.number().required().label("Taxes"),
          brokerFee: yup.number().required().label("Broker Fees"),
        }),
        daysToCancel: yup.number().required().label("Days To Cancel"),
        minimumEarnedPercent: yup
          .number()
          .required()
          .label("Minimum Earned Premium"),
        auditablePolicy: yup.bool(),
        hasShortRateTerms: yup.bool(),
        hasFilings: yup.bool(),
      })
    )
    .strict(),
});

// Open review and confirm
const openReviewInfo = () => {
  var confirmReviewBtn = document.getElementById("confirmReviewBtn");
  confirmReviewBtn.click();
};

// Gets form data on submit and post
function onSubmit(formData) {
  formData.policies.forEach((formDataValues) => {
    formDataValues["policyNumber"] = "TBD";
    formDataValues["expirationDate"] = "";
    formDataValues["customGuid"] = "";
    formDataValues["intermediary"] = null
  });

  // Save insured information
  applicationStore.savePolicyData(formData.policies);

  // after validations and submit open the next option
  openReviewInfo();
}
</script>

<template>
  <div v-if="currentApplication.insured.contact">
    <Form @submit="onSubmit" :validation-schema="schema">
      <FieldArray name="policies">
        <fieldset
          class="InputGroup"
          v-for="(field, idx) in currentApplication.policies"
          :key="field.key"
        >
          <div class="card mb-4 cardPavo">
            <div class="card-header">
              <div class="float-start">Policy {{ idx + 1 }}</div>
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
                      :value="currentApplication.policies[idx].lobUid"
                    >
                      <option
                        v-for="(option, key) in sortLOBs(LOBs)"
                        :key="key"
                        :value="option.lob_uid"
                        :selected="
                          currentApplication.policies[idx].lobUid ==
                          option.lob_uid
                            ? true
                            : false
                        "
                      >
                        {{ option.lob_name }}
                      </option>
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
                      :value="currentApplication.policies[idx].effectiveDate"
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

                <!-- Policy Term Months -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      type="number"
                      :name="`policies[${idx}].policyTerm`"
                      :id="`policyTerm_${idx}`"
                      :value="currentApplication.policies[idx].policyTerm"
                      class="form-control"
                      placeholder
                    />
                    <label :for="`policyTerm_${idx}`"
                      >Policy Terms in Months</label
                    >
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].policyTerm`"
                    />
                  </div>
                </div>

                <!-- Policy Premium -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].premium`"
                        :id="`premium_${idx}`"
                        :value="currentApplication.policies[idx].premium"
                        class="form-control"
                        placeholder
                      />
                      <label :for="`premium_${idx}`">Policy Premium</label>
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
                        :value="
                          currentApplication.policies[idx].fees.taxStampFee
                        "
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

                <!-- Policy Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].fees.policyFee`"
                        :value="currentApplication.policies[idx].fees.policyFee"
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

                <!-- Insurance Company -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      :name="`policies[${idx}].carrierUid`"
                      :id="`insuranceCompany_${idx}`"
                      class="form-select"
                      as="select"
                      :value="currentApplication.policies[idx].carrierUid"
                    >
                      <option
                        v-for="(option, key) in sortCarriers(Carriers)"
                        :key="key"
                        :value="option.carrier_uid"
                        :selected="
                          currentApplication.policies[idx].carrierUid ==
                          option.carrier_uid
                            ? true
                            : false
                        "
                      >
                        {{ option.carrier_name }}
                      </option>
                    </Field>

                    <label :for="`insuranceCompany_${idx}`"
                      >Insurance Company</label
                    >
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].carrierUid`"
                    />
                  </div>
                </div>

                <!-- Wholesaler Or General Agent -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field :name="`policies[${idx}].intermediaryUid`" :id="`intermediaryUid_${idx}`" as="select"
                      class="form-select" :value="currentApplication.policies[idx].intermediaryUid">
                      <option v-for="intermediary in intermediaries" :key="intermediary.intermediary_uid"
                        :value="intermediary.intermediary_uid">
                        {{ intermediary.name }}
                      </option>
                    </Field>

                    <label :for="`intermediaryUid_${idx}`"
                      >Wholesaler Or General Agent</label
                    >
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].intermediaryUid`"
                    />
                  </div>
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
                        :value="currentApplication.policies[idx].fees.brokerFee"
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

                <!-- Days to Cancel -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field
                      :name="`policies[${idx}].daysToCancel`"
                      :id="`daysToCancel_${idx}`"
                      :value="currentApplication.policies[idx].daysToCancel"
                      class="form-select"
                      as="select"
                    >
                      <option
                        v-for="(option, key) in daysToCancel"
                        :key="key"
                        :value="option"
                        :selected="
                          currentApplication.policies[idx].daysToCancel ==
                          option
                            ? true
                            : false
                        "
                      >
                        {{ option }}
                      </option>
                    </Field>
                    <label :for="`daysToCancel_${idx}`">Days to Cancel</label>
                    <ErrorMessage
                      class="text-danger"
                      :name="`policies[${idx}].daysToCancel`"
                    />
                  </div>
                </div>

                <!-- Minimum Earned Premium-->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <div class="form-floating">
                      <Field
                        type="number"
                        :name="`policies[${idx}].minimumEarnedPercent`"
                        :id="`minimumEarnedPercent_${idx}`"
                        :value="
                          currentApplication.policies[idx].minimumEarnedPercent
                        "
                        class="form-control"
                        placeholder
                      />
                      <label :for="`minimumEarnedPercent_${idx}`"
                        >Minimum Earned Premium</label
                      >
                    </div>
                    <span class="input-group-text">%</span>
                  </div>
                  <ErrorMessage
                    class="text-danger"
                    :name="`policies[${idx}].minimumEarnedPercent`"
                  />
                </div>

                <!-- Checkbox Options -->
                <div class="col-lg-4">
                  <div class="mb-3">
                    <p>Does the policy have?</p>

                    <!-- Auditable Policy -->
                    <label :for="`auditablePolicy_${idx}`">
                      <Field
                        type="checkbox"
                        :name="`policies[${idx}].auditablePolicy`"
                        :id="`auditablePolicy_${idx}`"
                        :value="true"
                        class="form-check-input"
                        v-model="
                          currentApplication.policies[idx].auditablePolicy
                        "
                      />
                      Auditable Policy
                    </label>
                    <br />

                    <!-- Short Rate Cancellation -->
                    <label :for="`shortRateCancellation_${idx}`">
                      <Field
                        type="checkbox"
                        :name="`policies[${idx}].hasShortRateTerms`"
                        :id="`shortRateCancellation_${idx}`"
                        :value="true"
                        class="form-check-input"
                        v-model="
                          currentApplication.policies[idx].hasShortRateTerms
                        "
                      />
                      Short Rate Cancellation
                    </label>
                    <br />

                    <!-- PUC or DOT Auto Filling -->
                    <label :for="`pucDotAutoFilling_${idx}`">
                      <Field
                        type="checkbox"
                        :name="`policies[${idx}].hasFilings`"
                        :id="`pucDotAutoFilling_${idx}`"
                        :value="true"
                        class="form-check-input"
                        v-model="currentApplication.policies[idx].hasFilings"
                      />
                      PUC or DOT Auto Filling
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>
      </FieldArray>

      <!-- Submit button -->
      <div class="col text-center">
        <button
          type="submit"
          id="submitApplicationPolicy"
          class="btn btn-primary mt-2"
        >
          Continue to Review <i class="bi bi-arrow-bar-down"></i>
        </button>
      </div>
    </Form>
  </div>
</template>
