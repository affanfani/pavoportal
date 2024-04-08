<script setup>
import { computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";

const applicationsStore = useApplicationStore();
const currentApplication = computed(
  () => applicationsStore.getCurrentApplicationData
);
</script>

<template>
  <div>
    <!-- Insured Info -->
    <div class="card text-bg-light mb-4">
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
      class="card text-bg-light mb-4"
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
            <div class="mb-5" v-if="policy">{{ policy.policyTerm }} Months</div>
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
              {{ policy.premium }}
            </div>
          </div>

          <!-- Taxes Fees -->
          <div class="col-sm-4 col-lg-3">
            <h6 class="card-subtitle">Taxes Fees</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.fees.taxStampFee }}
            </div>
          </div>

          <!-- Policy Fees -->
          <div class="col-sm-4 col-lg-3">
            <h6 class="card-subtitle">Policy Fees</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.fees.policyFee }}
            </div>
          </div>

          <!-- Broker Fees -->
          <div class="col-sm-4 col-lg-3">
            <h6 class="card-subtitle">Broker Fees</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.fees.brokerFee }}
            </div>
          </div>

          <!-- Policy Insurance Company -->
          <div class="col-sm-6 col-lg-3">
            <h6 class="card-subtitle">Insurance Company</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.carrier.uid }}
            </div>
          </div>

          <!-- Policy Intermediary -->
          <div class="col-sm-6 col-lg-3">
            <h6 class="card-subtitle">Wholesaler Or General Agent</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.intermediary }}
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
            <h6 class="card-subtitle">Plicy Has Filings</h6>
            <div class="mb-5" v-if="policy">
              {{ policy.hasFilings ? "Yes" : "No" }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
