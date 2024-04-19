<!-- @format -->

<script setup>
import router from "@/router";
import { computed } from "vue";
import { formatCurrency } from "@/utils/format";
import Carriers from "@/assets/json/carriers.json";
import Intermediaries from "@/assets/json/intermediaries.json";
import { useApplicationStore } from "@/stores/applicationStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Current application data
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);

// Get Response application data and UID
const applicationResponseUID = computed(
  () => applicationStore.getApplicationResponseUID
);

// Find Carrier UID and display Name
const findCarrier = (uuid) => {
  const found = Carriers.find((item) => item.carrier_uid === uuid);
  return found.carrier_name;
};

// Find intermediaryUID and display name
const findIntermediary = (uid) => {
  const found = Intermediaries.find((item) => item.intermediary_uid === uid);
  return found.intermediary_name;
};

// validation and Form scheme
const validationSchema = yup.object({
  brokerSignatureEmail: yup
    .string()
    .email()
    .required()
    .label("Broker Signature Email"),
});

// Gets form data on submit and post
const onSubmit = async (formData) => {
  await applicationStore.createApplication(formData.brokerSignatureEmail);
  if (applicationResponseUID.value.length > 0) {
    router.push({
      name: "applicationdetails",
      params: { uid: applicationResponseUID.value, showQuotes: true },
    });
  }
};
</script>

<template>
  <div>
    <!-- if no policy or insured information has been completed -->
    <div
      v-if="
        !currentApplication.insured.contact ||
        currentApplication.policies.length == 0
      "
    >
      Please complete Insured and Policy Information
    </div>

    <!-- Policy and insured information -->
    <div v-else>
      <!-- Insured Info -->
      <div class="card text-bg-light mb-4 cardPavo boxShadow">
        <div class="card-header">Insured Information</div>
        <div class="card-body">
          <div class="row">
            <!-- Insured Name -->
            <div class="col-sm-6 col-lg-4">
              <h6 class="card-subtitle">Name Insured</h6>
              <div class="mb-4" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.name }}
              </div>
            </div>

            <!-- Insured Email -->
            <div class="col-sm-6 col-lg-4">
              <h6 class="card-subtitle">Insured Email</h6>
              <div class="mb-4" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.email }}
              </div>
            </div>

            <!-- Insured Phone -->
            <div class="col-sm-6 col-lg-4">
              <h6 class="card-subtitle">Insured Phone</h6>
              <div class="mb-4" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.phone }}
              </div>
            </div>

            <!-- Insured Address -->
            <div class="col-sm-6 col-lg-4">
              <h6 class="card-subtitle">Address</h6>
              <div class="mb-4" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.address1 }}
              </div>
            </div>

            <!-- Insured Address City -->
            <div class="col-sm-6 col-lg-4">
              <h6 class="card-subtitle">City</h6>
              <div class="mb-4" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.city }}
              </div>
            </div>

            <!-- Insured Address State -->
            <div class="col-sm-3 col-lg-2">
              <h6 class="card-subtitle">State</h6>
              <div class="mb-4" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.state }}
              </div>
            </div>

            <!-- Insured Address State -->
            <div class="col-sm-3 col-lg-2">
              <h6 class="card-subtitle">Zipcode</h6>
              <div class="mb-4" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.zip }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Policies Info -->
      <div
        class="card text-bg-light mb-4 cardPavo boxShadow"
        v-for="(policy, key) in currentApplication.policies"
        :key="key"
      >
        <div class="card-header">Policy {{ key + 1 }}</div>
        <div class="card-body">
          <div class="row">
            <!-- Coverage Type -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Coverage Type</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.lob }}
              </div>
            </div>

            <!-- Policy Effective Date -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Policy Effective Date</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.effectiveDate }}
              </div>
            </div>

            <!-- Policy Term Month -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Policy Term in Months</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.policyTerm }} Months
              </div>
            </div>

            <!-- Policy Days to cancel -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Days to Cancel</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.daysToCancel }}
              </div>
            </div>

            <!-- Policy Premium -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Policy Premium</h6>
              <div class="mb-5" v-if="policy">
                {{ formatCurrency(policy.premium) }}
              </div>
            </div>

            <!-- Taxes Fees -->
            <div class="col-sm-4 col-lg-3">
              <h6 class="card-subtitle">Taxes Fees</h6>
              <div class="mb-5" v-if="policy">
                {{ formatCurrency(policy.fees.taxStampFee) }}
              </div>
            </div>

            <!-- Policy Fees -->
            <div class="col-sm-4 col-lg-3">
              <h6 class="card-subtitle">Policy Fees</h6>
              <div class="mb-5" v-if="policy">
                {{ formatCurrency(policy.fees.policyFee) }}
              </div>
            </div>

            <!-- Broker Fees -->
            <div class="col-sm-4 col-lg-3">
              <h6 class="card-subtitle">Broker Fees</h6>
              <div class="mb-5" v-if="policy">
                {{ formatCurrency(policy.fees.brokerFee) }}
              </div>
            </div>

            <!-- Policy Insurance Company -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Insurance Company</h6>
              <div class="mb-5" v-if="policy">
                {{ findCarrier(policy.carrierUID) }}
              </div>
            </div>

            <!-- Policy intermediaryUID -->
            <div class="col-sm-6 col-lg-3">
              <h6 class="card-subtitle">Wholesaler Or General Agent</h6>
              <div class="mb-5" v-if="policy">
                {{ findIntermediary(policy.intermediaryUID) }}
              </div>
            </div>

            <!-- Policy Is Auditable -->
            <div class="col-sm-6 col-lg-2">
              <h6 class="card-subtitle">Policy Is Auditable</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.auditablePolicy ? "Yes" : "No" }}
              </div>
            </div>

            <!-- Short Rate Terms -->
            <div class="col-sm-6 col-lg-2">
              <h6 class="card-subtitle">Short Rate Terms</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.hasShortRateTerms ? "Yes" : "No" }}
              </div>
            </div>

            <!-- Has Filings -->
            <div class="col-sm-6 col-lg-2">
              <h6 class="card-subtitle">Policy Has Filings</h6>
              <div class="mb-5" v-if="policy">
                {{ policy.hasFilings ? "Yes" : "No" }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Form @submit="onSubmit" :validation-schema="validationSchema">
        <!-- Insured Email -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              name="brokerSignatureEmail"
              id="brokerSignatureEmail"
              class="form-control"
              placeholder
            />
            <label for="brokerSignatureEmail">Signing Broker Email</label>
            <ErrorMessage class="text-danger" name="brokerSignatureEmail" />
          </div>
        </div>
        <!-- Submit button -->
        <div class="col text-center">
          <button type="submit" class="btn btn-primary mt-2">
            Save Application and get Quotes
          </button>
        </div>
      </Form>
    </div>
  </div>
</template>
