<!-- @format -->

<script setup>
import router from "@/router";
import { computed, ref, onMounted, toRaw, watch } from "vue";
import { findLOB, findCarrier, findIntermediary } from "@/utils/arraySortFind";
import { formatCurrency } from "@/utils/format";
import { useApplicationStore } from "@/stores/applicationStore";
import { useIntermediaryStore } from "@/stores/intermediariesStore";
import { useCarrierStore } from "../../stores/carrierStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { Form } from "vee-validate";


// Loading Stores
const applicationStore = useApplicationStore();
const intermediariesStore = useIntermediaryStore();
const carrierStore = useCarrierStore();
const lobStore = useLineOfBusinessStore();
const originalApplication = ref(null);

// Get Current application & intermediaries data
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);
const intermediaries = computed(() => intermediariesStore.getIntermediaries);
const carriers = computed(() => carrierStore.getCarriers);
const lineOfBusiness = computed(() => lobStore.getLobs);
const checkDirectAppointment = ref(false);
const confirmationCheckBox = ref(false)

function normalizeApp(app) {
  const copy = JSON.parse(JSON.stringify(app));
  delete copy.confirmationDate;
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.__v_isRef;
  delete copy.__ob__;
  return copy;
}

function getRelevantFields(app) {
  return {
    agencyUid: app.agencyUid,
    type: app.type,
    insured: {
      name: app.insured?.name,
      contact: {
        name: app.insured?.contact?.name,
        email: app.insured?.contact?.email,
        phone: app.insured?.contact?.phone,
      },
      address: {
        address1: app.insured?.address?.address1,
        city: app.insured?.address?.city,
        state: app.insured?.address?.state,
        zip: app.insured?.address?.zip,
      }
    },
    policies: app.policies?.map(policy => ({
      uid: policy.uid,
      policyNumber: policy.policyNumber,
      isEndorsement: policy.isEndorsement,
      isCancellation: policy.isCancellation,
      effectiveDate: policy.effectiveDate,
      policyTerm: policy.policyTerm,
      policyTermUnit: policy.policyTermUnit,
      carrierUid: policy.carrierUid,
      carrierSameAsApplication: policy.carrierSameAsApplication,
      lobUid: policy.lobUid,
      premium: policy.premium,
      fees: {
        policyFee: policy.fees?.policyFee,
        taxStampFee: policy.fees?.taxStampFee,
        brokerFee: policy.fees?.brokerFee,
      },
      minimumEarnedPercent: policy.minimumEarnedPercent,
      daysToCancel: policy.daysToCancel,
      hasShortRateTerms: policy.hasShortRateTerms,
      hasFilings: policy.hasFilings,
      auditablePolicy: policy.auditablePolicy,
      customGuid: policy.customGuid,
      intermediaryUid: policy.intermediaryUid
    })) || []
  };
}

watch(
  () => currentApplication.value,
  (newVal) => {
    if (newVal && newVal.uid) {
      originalApplication.value = getRelevantFields(toRaw(newVal));
    }
  },
  { immediate: true }
);
function onlyEmailChanged(current, original) {
  const emailChanged = current.insured?.contact?.email !== original.insured?.contact?.email;

  const clean = obj => {
    const copy = JSON.parse(JSON.stringify(obj));
    if (copy.insured && copy.insured.contact) {
      delete copy.insured.contact.email;
    }
    return copy;
  };

  const restEqual = JSON.stringify(clean(current)) === JSON.stringify(clean(original));

  return emailChanged && restEqual;
}
const hasApplicationChanged = () => {
  const current = getRelevantFields(toRaw(currentApplication.value));
  const original = originalApplication.value;
  return JSON.stringify(current) !== JSON.stringify(original);
};
// Gets form data on submit and post
const onSubmit = async () => {
  const allChecked = currentApplication.value.policies.every((policy) => {
    return policy.intermediaryUid !== "0" || policy.directAppointment;
  });
  if (!allChecked) {
    checkDirectAppointment.value = true;
    return;
  }
  console.log("Diff", {
      current: normalizeApp(toRaw(currentApplication.value)),
      original: originalApplication.value,
    });

  if (hasApplicationChanged()) {
      // Save the confirmation_date
    console.log("Application has changed, proceeding with update.");

    const result = onlyEmailChanged(currentApplication.value, originalApplication.value);

    if (result) {
      console.log("Only email has changed, updating insured info only.");
      await applicationStore.updateApplicationInsuredInfo(currentApplication.value);
    } else{
      currentApplication.value.confirmationDate = new Date().toISOString();
      applicationStore.savePolicyData(currentApplication.value.policies);
      await applicationStore.updateApplication();

    }
  
    } else {
    console.log("No changes detected in the application, skipping update.");

    }



    // Go back to Application View
    router.push({
      name: "applicationdetails",
      params: { uid: currentApplication.value.uid },
      query: { reload: Date.now() }
    })

};
</script>

<template>
  <div>
    <!-- if no policy or insured information has been completed -->
    <div v-if="
      !currentApplication.insured.contact ||
      currentApplication.policies.length == 0
    ">
      Please complete Insured and Policy Information
    </div>

    <!-- Policy and insured information -->
    <div v-else>
      <!-- Insured Info -->
      <div class="card text-bg-light mb-4 cardPavo boxShadow">
        <div class="card-header">Insured Information</div>
        <div class="card-body pb-4 striped-card">
          <div class="row">
            <!-- Insured Name -->
            <div class="col-sm-6 col-lg-4 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Name Insured</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.name }}
              </div>
            </div>

            <!-- Insured Email -->
            <div class="col-sm-6 col-lg-4 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Insured Email</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.email }}
              </div>
            </div>

            <!-- Insured Phone -->
            <div class="col-sm-6 col-lg-4 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Insured Phone</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.contact">
                {{ currentApplication.insured.contact.phone }}
              </div>
            </div>

            <!-- Insured Address -->
            <div class="col-sm-6 col-lg-4 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Address</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.address1 }}
              </div>
            </div>

            <!-- Insured Address City -->
            <div class="col-sm-6 col-lg-4 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">City</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.city }}
              </div>
            </div>

            <!-- Insured Address State -->
            <div class="col-sm-3 col-lg-2 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">State</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.state }}
              </div>
            </div>

            <!-- Insured Address State -->
            <div class="col-sm-3 col-lg-2 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Zipcode</h6>
              </div>
              <div class="striped-row" v-if="currentApplication.insured.address">
                {{ currentApplication.insured.address.zip }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Policies Info -->
      <div class="card text-bg-light mb-4 cardPavo boxShadow" v-for="(policy, key) in currentApplication.policies"
        :key="key">
        <div class="card-header">Policy {{ key + 1 }}</div>
        <div class="card-body card-body pb-4 striped-card">
          <div class="row">
            <!-- Coverage Type -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Coverage Type</h6>
              </div>

              <div class="striped-row" v-if="policy">
                {{ findLOB(lineOfBusiness, policy.lobUid) }}
              </div>
            </div>

            <!-- Policy Effective Date -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Effective Date</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{new Date(policy.effectiveDate).toLocaleDateString("en-US", { timeZone: "UTC" })}}
              </div>
            </div>

            <!-- Policy Term Month -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Term in Months</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ policy.policyTerm }} Months
              </div>
            </div>

            <!-- Policy Days to cancel -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Days to Cancel</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ policy.daysToCancel }}
              </div>
            </div>

            <!-- Policy Premium -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Premium</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ formatCurrency(policy.premium) }}
              </div>
            </div>

            <!-- Taxes Fees -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Taxes Fees</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ formatCurrency(policy.fees.taxStampFee) }}
              </div>
            </div>

            <!-- Policy Fees -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Fees</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ formatCurrency(policy.fees.policyFee) }}
              </div>
            </div>

            <!-- Broker Fees -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Broker Fees</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ formatCurrency(policy.fees.brokerFee) }}
              </div>
            </div>

            <!-- Policy Insurance Company -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Insurance Company</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ findCarrier(carriers, policy.carrierUid) }}
              </div>
            </div>

            <!-- Policy intermediaryUid -->
            <div class="col-sm-6 col-lg-3 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Wholesaler Or General Agent</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ findIntermediary(intermediaries, policy.intermediaryUid) }}
              </div>
            </div>

            <!-- Policy Is Auditable -->
            <div class="col-sm-6 col-lg-2 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Is Auditable</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ policy.auditablePolicy ? "Yes" : "No" }}
              </div>
            </div>

            <!-- Short Rate Terms -->
            <div class="col-sm-6 col-lg-2 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Short Rate Terms</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ policy.hasShortRateTerms ? "Yes" : "No" }}
              </div>
            </div>

            <!-- Has Filings -->
            <div class="col-sm-6 col-lg-2 p-0 mb-2">
              <div class="striped-row-title striped-row">
                <h6 class="card-subtitle">Policy Has Filings</h6>
              </div>
              <div class="striped-row" v-if="policy">
                {{ policy.hasFilings ? "Yes" : "No" }}
              </div>
            </div>

            <!-- Has  Direct Appointment - No Wholesaler/GA -->
            <div class="p-0">
              <div class="striped-row" v-if="policy && policy.intermediaryUid == '0'">
                <label :for="`pucDirectAppointment_${key}`">
                  <input type="checkbox" class="form-check-input me-2" v-model="policy.directAppointment" />
                  <b>I confirm direct appointment with carrier, no GA or
                    Wholesaler for the account</b>
                </label>
                <div class="text-danger" v-if="
                  !policy.directAppointment &&
                  policy.intermediaryUid === '0' &&
                  checkDirectAppointment
                ">
                  Please confirm direct appointment with carrier
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- confirmation checkbox -->
      <div class="form-check mb-3 d-flex justify-content-center">
        <input class="form-check-input" type="checkbox" id="confirmationCheck" v-model="confirmationCheckBox"
          required />
        <label class="form-check-label mx-2" for="confirmationCheck">
          I certify that I have reviewed all information provided in this application and confirm that it is complete,
          accurate, and up to date.
        </label>
      </div>

      <Form @submit="onSubmit">
        <!-- Submit button -->
        <div class="col text-center">
          <button type="submit" class="btn btn-primary mt-2" :disabled="!confirmationCheckBox">
            Save Application and get Quotes
          </button>
        </div>
      </Form>
    </div>
  </div>
</template>

<style scoped>
.striped-row {
  padding: 5px 0px 16px 16px;
}

.striped-row-title {
  background-color: #efefef;
  padding: 12px 16px;
}

.striped-card {
  padding: 0px 12px 0px 12px;
  margin-right: -1;
}
</style>
