<script setup>
import PayeeInfoForm from "@/components/PaymentRequests/PayeeInfoForm.vue";
import PolicyHolderInfoForm from "@/components/PaymentRequests/PolicyHolderInfoForm.vue";
import PolicyDetailsInfoForm from "@/components/PaymentRequests/PaymentDetailsInfoForm.vue";
import { usePaymentRequestStore } from "../../../stores/paymentRequestStore";
import { onBeforeMount, ref } from "vue";
import GenericLoader from "@/components/Loaders/GenericLoader.vue";

const isLoading = ref(false)
const setIsLoading = (val) => {
    isLoading.value = val
}
const paymentStore = usePaymentRequestStore();
onBeforeMount(() => {
    paymentStore.resetPaymentSchema();
});
</script>

<template>
    <div class="paymentCreate">
        <div class="container">
            <div v-if="isLoading">
                <GenericLoader logoHeight="50vh" loadingText="Submitting Data ..." />
            </div>
            <div v-else class="card my-5 cardPavo boxShadow">
                <h5 class="card-header">Payment</h5>
                <div class="">
                    <div class="accordion accordion-flush" id="accordionPayment">
                        <div class="accordion-item">
                            <h2 class="accordion-header">
                                <button class="accordion-button" type="button" data-bs-toggle="collapse"
                                    data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
                                    Payee
                                </button>
                            </h2>
                            <div id="collapseOne" class="accordion-collapse collapse show"
                                data-bs-parent="#accordionPayment">
                                <div class="accordion-body">
                                    <PayeeInfoForm />
                                </div>
                            </div>
                        </div>
                        <div class="accordion-item">
                            <h2 class="accordion-header">
                                <button class="accordion-button collapsed" id="policyHolderInfoBtn" type="button"
                                    data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false"
                                    aria-controls="collapseTwo">
                                    Policyholder Info
                                </button>
                            </h2>

                            <div id="collapseTwo" class="accordion-collapse collapse"
                                data-bs-parent="#accordionPayment">
                                <div class="accordion-body">
                                    <PolicyHolderInfoForm />
                                </div>
                            </div>
                        </div>
                        <div class="accordion-item">
                            <h2 class="accordion-header">
                                <button id="paymentDetailsBtn" class="accordion-button collapsed" type="button"
                                    data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false"
                                    aria-controls="collapseThree">
                                    Payment Details
                                </button>
                            </h2>
                            <div id="collapseThree" class="accordion-collapse collapse"
                                data-bs-parent="#accordionPayment">
                                <div class="accordion-body">
                                    <PolicyDetailsInfoForm @setIsLoading="setIsLoading" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style></style>
