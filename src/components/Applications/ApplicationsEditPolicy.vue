<!-- @format -->

<script setup>
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import UsaStates from "@/assets/json/US-states.json";
import {
  sortLOBs,
  sortCarriers,
} from "@/utils/arraySortFind";
import { computed, onMounted, ref } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useIntermediaryStore } from "@/stores/intermediariesStore";
import { getAddressByRef } from "@/utils/addressAutocomplete";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();
const intermediariesStore = useIntermediaryStore();

// Fetch intermediaries on component mount
onMounted(() => {
  intermediariesStore.fetchIntermediaries();
});

// Get application & intermediaries data
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);
const intermediaries = computed(
  () => intermediariesStore.getIntermediaries
);

// Main Const
const daysToCancel = [10, 15, 20, 30, 40, 50, 60];
const gAddressRefs = ref([{
  gAddressAutocomplete: "",
  gAddressCity: "",
  gAddressState: "",
  gAddressZip: ""
}])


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
        directAppointment: yup.bool()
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
  });

  // Save insured information
  applicationStore.savePolicyData(formData.policies);

  // after validations and submit open the next option
  openReviewInfo();
}
const handleInput = (value, idx) => {
  getAddressByRef(
    gAddressRefs.value[idx],
    `wholesaleraddress_${idx}`
  );
}

const handlePush = (pushFn) => {
  pushFn({});
  currentApplication.value.policies.push({
    carrierUid: "",
    lobUid: "",
    effectiveDate: "",
    policyTerm: "",
    premium: "",
    intermediaryUid: "",
    fees: {
      policyFee: 0,
      taxStampFee: 0,
      brokerFee: 0,
    },
    daysToCancel: "",
    minimumEarnedPercent: 0,
    auditablePolicy: false,
    hasShortRateTerms: false,
    hasFilings: false,
    intermediary: {
      name: "",
      address: {
        address1: "",
        city: "",
        state: "",
        zip: "",
      }
    },
  });
  gAddressRefs.value.push({
    gAddressAutocomplete: "",
    gAddressCity: "",
    gAddressState: "",
    gAddressZip: ""
  })
}
const handleRemove = (idx, removeFn) => {
  currentApplication.value.policies.splice(idx, 1);
  removeFn(idx);
  gAddressRefs.value.splice(idx, 1)
}
</script>

<template>
  <div v-if="currentApplication.insured.contact">
    <Form @submit="onSubmit" :validation-schema="schema">
      <FieldArray name="policies" v-slot="{ push, remove }">
        <fieldset
          class="InputGroup"
          v-for="(field, idx) in currentApplication.policies"
          :key="field.key"
        >
          <div class="card mb-4 cardPavo">
            <div class="card-header">
              <div class="float-start">Policy {{ idx + 1 }}</div>
              <div class="float-end">
                <div class="btn-link clickable" v-if="idx > 0" @click="() => handleRemove(idx, remove)">
                  <small class="text-white">Remove</small>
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
                    <Field 
                      :name="`policies[${idx}].intermediaryUid`" 
                      :id="`intermediaryUid_${idx}`" 
                      as="select"
                      class="form-select"
                      @input="event => handleInput(event, idx)"
                      :value="currentApplication.policies[idx].intermediaryUid"
                      v-model="currentApplication.policies[idx].intermediaryUid" 
                    >
                      <option 
                        v-for="intermediary in intermediaries" 
                        :key="intermediary.intermediary_uid" 
                        :value="intermediary.intermediary_uid"
                      >
                        {{ intermediary.name }}
                      </option>
                    </Field>

                    <label :for="`intermediaryUid_${idx}`">
                      Wholesaler Or General Agent
                    </label>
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

                <!-- Additional Wholesaler Fields -->
                <div v-if = "currentApplication.policies[idx].intermediaryUid === '1'" class="row">
                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.name`" :id="`wholesalerName_${idx}`"
                        class="form-control" placeholder="Wholesaler Or General Agent" />
                      <label :for="`wholesalerName_${idx}`" class="custom-floating-label">Wholesaler Or General Agent</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.name`" />
                  </div>
                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.address1`"
                        :id="`wholesaleraddress_${idx}`" class="form-control" placeholder="Address" />
                      <label :for="`gAddressAutocomplete`" class="custom-floating-label">Address</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.address1`" />
                  </div>
                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.city`"
                        :id="`wholesalerCity_${idx}`" class="form-control" placeholder="City"
                        v-model='gAddressRefs[idx].gAddressCity' />
                      <label :for="`wholesalerCity_${idx}`" class="custom-floating-label">City</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.city`" />
                  </div>
                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field as="select" :name="`policies[${idx}].intermediary.address.state`"
                        :id="`wholesalerState_${idx}`" class="form-select" v-model="gAddressRefs[idx].gAddressState">
                        <option v-for="(state, key) in UsaStates" :key="key" :value="state.value">
                          {{ state.text }}
                        </option>
                      </Field>
                      <label :for="`wholesalerState_${idx}`">State</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.state`" />
                  </div>
                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.zip`"
                        :id="`wholesalerZip_${idx}`" class="form-control" placeholder="Zip Code"
                        v-model="gAddressRefs[idx].gAddressZip" />
                      <label :for="`wholesalerZip_${idx}`" class="custom-floating-label">Zip Code</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.zip`" />
                  </div>
                  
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

                    <label :for="`directAppointment_${idx}`">
                      <Field
                        type="checkbox"
                        :name="`policies[${idx}].directAppointment`"
                        :id="`directAppointment_${idx}`"
                        :value="true"
                        class="form-check-input d-none"
                        v-model="currentApplication.policies[idx].directAppointment"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>
        <div class="row">
          <button type="button" class="btn btn-link mb-3" @click="() => handlePush(push)">
            + Add Another Policy
          </button>
        </div>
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
<style scoped>
.custom-floating-label {
  color: rgba(var(--bs-body-color-rgb), .65); 
  transform: scale(.85) translateY(-.5rem) translateX(.15rem); 
}
</style>