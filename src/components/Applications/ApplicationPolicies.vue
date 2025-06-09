<script setup>
import { computed, ref, onMounted } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useIntermediaryStore } from "@/stores/intermediariesStore";
import { useCarrierStore } from "@/stores/carrierStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import GenericLoader from "../Loaders/GenericLoader.vue";
import { findLOB, findCarrier, findIntermediary } from "@/utils/arraySortFind";

const props = defineProps(["appUid"]);
const applicationStore = useApplicationStore();
const lobStore = useLineOfBusinessStore();
const carrierStore = useCarrierStore();
const intermediaryStore = useIntermediaryStore();

const lineOfBusiness = computed(() => lobStore.getLobs);
const carriers = computed(() => carrierStore.getCarriers || []);
const intermediaries = computed(() => intermediaryStore.getIntermediaries || []);
const policies = computed(() => applicationStore.getApplicationPolicies || []);
const isLoading = computed(() => applicationStore.getIsLoadingPolicies);


onMounted(async () => {
  lobStore.fetchLobs();
  carrierStore.fetchCarriers();
  intermediaryStore.fetchIntermediaries();

  if (props.appUid) {
    await applicationStore.getPolicies(props.appUid);
    console.log("Policies", applicationStore.getApplicationPolicies);
  }
});


</script>

<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Policies</div>
    </h5>
    <div class="card-body">
      <!-- Policies Table -->
      <div class="">
        <div class="card my-2 flex-fill">
          <div class="card-body" style="position: relative;">
            <GenericLoader v-if="isLoading" loading-text="Loading Policies ..." />
            <div v-else>
              <h5
                class="card-title subTitle"
                style="position: absolute; top: 1rem; left: 1rem; background: white; z-index: 2; padding-right: 1rem;"
              >
                Policies
              </h5>

              <div
                v-if="policies.length > 0"
                style="max-height: 200px; overflow-y: auto; margin-top: 2.5rem; border-top: 1px solid #ccc;"
              >
                <table class="table" style="width: 100%;">
                  <thead>
                    <tr>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 13%;">
                        Effective Date
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 15%;">
                        Coverage
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 22%;">
                        Insurance Company
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 22%;">
                        Wholesaler/GA
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 10%;">
                        Premium
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 23%;">
                        Taxes/Fees
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(policy, index) in policies" :key="index">
                      <td style="white-space: nowrap">
                        {{ policy.effectiveDate?.replaceAll('-', '/') }}
                      </td>
                      <td style="white-space: nowrap">{{ findLOB(lineOfBusiness, policy.lobUid) }}</td>
                      <td>{{ findCarrier(carriers, policy.carrierUid) }}</td>
                      <td>{{ findIntermediary(intermediaries, policy.intermediaryUid) }}</td>
                      <td>${{ Number(policy.premium).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}</td>
                      <td>${{ Number(policy.fees.policyFee + policy.fees.taxStampFee + policy.fees.brokerFee).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}</td>
                    </tr>
                  </tbody>
                </table>
               </div>
              <div v-else class="text-muted" style="margin-top: 2.5rem;">No policies added</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
