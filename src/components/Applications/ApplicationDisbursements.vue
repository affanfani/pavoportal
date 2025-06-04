<script setup>
import { computed, ref, onMounted } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import GenericLoader from "../Loaders/GenericLoader.vue";

const props = defineProps(["appUid"]);
const applicationStore = useApplicationStore();

const isLoading = computed(() => applicationStore.getIsLoadingDisbursements);
const disbursementsData = computed(() => applicationStore.getApplicationDisbursements);
const disbursements = computed(() => disbursementsData.value || []);

onMounted(async () => {
  if (props.appUid) {
    await applicationStore.getDisbursements(props.appUid);
  }
});
</script>

<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Disbursements</div>
    </h5>
    <div class="card-body">
      <!-- Disbursements Table -->
      <div class="">
        <div class="card my-2 flex-fill">
          <div class="card-body" style="position: relative;">
            <GenericLoader v-if="isLoading" loading-text="Loading Disbursements ..." />
            <div v-else>
              <h5
                class="card-title subTitle"
                style="position: absolute; top: 1rem; left: 1rem; background: white; z-index: 2; padding-right: 1rem;"
              >
                Disbursements
              </h5>

              <div
                v-if="disbursements.length > 0"
                style="max-height: 200px; overflow-y: auto; margin-top: 2.5rem; border-top: 1px solid #ccc;"
              >
                <table class="table" style="width: 100%;">
                  <thead>
                    <tr>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 15%;">
                        Payment Date
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 10%;">
                        Amount
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 15%;">
                        Paid to
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 20%;">
                        Coverage Type
                      </th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 40%;">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(disbursement, index) in disbursements" :key="index">
                      <td style="white-space: nowrap">
                        {{ new Date(disbursement.payment_date).toLocaleDateString("en-US") }}
                      </td>
                      <td style="white-space: nowrap">${{ Number(disbursement.amount).toLocaleString(undefined, { minimumFractionDigits: 2 }) }}</td>
                      <td>{{ disbursement.pay_to }}</td>
                      <td>
                        {{ disbursement.endorsement_uid
                        ? `${disbursement.coverage_type} (Endorsement)`
                        : (disbursement.coverage_type || "Not Available")}}
                      </td>
                      <td>{{ disbursement.notes }}</td>
                    </tr>
                  </tbody>
                </table>
               </div>
              <div v-else class="text-muted" style="margin-top: 2.5rem;">No disbursements added</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
