<script setup>
import { defineProps, onBeforeMount, ref, computed, nextTick } from 'vue';
import { formatCurrency } from "@/utils/format";
import { useInsuredStore } from "@/stores/insuredStore";


const props = defineProps({
    handleMakePayment: {
        type: Function,
        default: () => {},
    },
    handleSetupAutoPay: {
        type: Function,
        default: () => {},
    },
    showPaymentSign:{
        type: Boolean,
        default: false
    },
    source:{
        type: String,
        default: undefined
    }
});

const insuredStore = useInsuredStore();
const paymentData = ref(null);
const customPaymentData = ref(null);
onBeforeMount(async () => {
    paymentData.value = insuredStore.getApplicationPaymentData;
    customPaymentData.value = insuredStore.getApplicationCustomPaymentData;
    console.log("paymentData:", paymentData.value);
    console.log("source:", props.source);
});

const pfaRead =ref(false);
const showPFAModal = ref(false);
const canAcknowledge = ref(false);
const pdfContainer = ref(null);

const openPFAModal = async () => {
  showPFAModal.value = true;
  await nextTick();
  if (pdfContainer.value) {
    pdfContainer.value.innerHTML = ""; 

    const embed = document.createElement("embed");
    embed.src = paymentData.value.pfa_original_url; 
    embed.type = "application/pdf";
    embed.width = "100%";
    embed.height = "600px"; 
    embed.style.border = "none";

    pdfContainer.value.appendChild(embed);
  } else {
    console.error("PDF container not found!");
  }
  setTimeout(() => {
    canAcknowledge.value = true;
  }, 5000);
};

// Check the payment status
const isCanceledMoreThan30Days = computed(() => {
    if (!paymentData.value) return false
    
    if (paymentData.value.status !== 'canceled') {
        return false
    }
    
    const dueDateStr = paymentData.value.payment_details?.due_date
    
    if (!dueDateStr) return false
    
    const dueDate = new Date(`${dueDateStr}T00:00:00Z`)
    const now = new Date()

    const diffInMs = now.getTime() - dueDate.getTime()
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24)
    
    return diffInDays > 30
})
const acknowledgePFA = () => {
  pfaRead.value = true;
  showPFAModal.value = false;
};

//const navigateToPayment = (url) => {
  //  if (typeof window !== 'undefined') {
    //    window.open(url, '_blank');
    //}
//};

</script>

<template>
    <div>
        <div class="card-body">
            <h5 class="subTitle mb-3">
                Amount Due
            </h5>
            <!-- Down payment made but waiting for insured to sign -->
            <div v-if="paymentData.status === 'quoteAccepted' && paymentData.payment_details.current_amount_due.amount == 0 && !paymentData.pfa_signed">
                <h5 class="mb-3 mt-4">Awaiting Signature</h5>
                <p class="mb-3">
                    We are waiting for the insured to sign the finance agreement.
                </p>
                <p>
                    Once signed, this will be send to the Finance Company for activation.
                </p>
            </div>

            <!-- Down payment made and insured signed.  Waiting for account to get activated -->
            <div v-else-if="paymentData.status === 'pendingApproval'">
                <h5 class="mb-3 mt-4">Please check back in a couple of days!</h5>
                <p class="mb-3">
                    Your Down Payment has been received and your loan is pending approval.
                </p>
                <p>
                    Once approved, you will be able to set up Autopay or make individual payments towards your
                    monthly amount due.
                </p>
            </div>

            <!-- Closed Account -->
            <div v-else-if="paymentData.status === 'closed'">
                <p>
                    No more payments due.
                </p>
            </div>

            <!-- Active Account -->
            <div v-else-if="paymentData.payment_details.current_amount_due.amount > 0" class="text-center">
                <h2 class="mb-1" v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.payment_details.current_amount_due.amount) }}</h2>
                <h2 class="mb-1" v-else>{{
                    formatCurrency(paymentData.payment_details.current_amount_due.amount) }}
                </h2>
                <p v-if="!paymentData.autopay">
                    <div class="mb-2">
                        <b>Due Date: 
                            <span v-if="paymentData.payment_details.due_date" :class="{ 'text-danger': new Date(paymentData.payment_details.due_date) < new Date() }">
                                {{ new Date(paymentData.payment_details.due_date).toLocaleDateString("en-US", { timeZone: "UTC" }) }}
                            </span>
                            <span v-else class="text-danger">Now</span>
                        </b>
                    </div>
                    
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'down_payment'">Down payment</span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'monthly_payment'">Monthly payment</span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'late_payment'" class="text-danger h6"><b>Late payment</b></span>
                    <span v-if="paymentData.payment_details.current_amount_due_type === 'down_payment_plus'">Down payment + First Installment</span>
                </p>
                
                <p v-if="paymentData.autopay">
                    No action required!<br />
                    Your payment has been scheduled.
                </p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <div v-else-if="paymentData.payment_details.payment_active && isCanceledMoreThan30Days">
                    <button 
                        v-if="paymentData.provider === 'FIRSTLink' && (paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel')"
                        @click="navigateToPayment('https://pbs.first-quotes.com/customerlogin.aspx?portfolio=900')"
                        type="button" class="btn btn-info me-2">
                        Make Payment
                    </button>
                    <button 
                        v-else-if="paymentData.provider === 'FIRSTLink' && (paymentData.status === 'quoteAccepted' || paymentData.status === 'pendingApproval')"
                        @click="navigateToPayment('https://www.firstecomplete.com/?entity=G04878')"
                        type="button" class="btn btn-info me-2">
                        Make Payment
                <div v-if="(paymentData.payment_details.current_amount_due_type === 'down_payment' || paymentData.payment_details.current_amount_due_type === 'down_payment_plus') && !pfaRead && paymentData.provider === 'FIRSTLink' && source === 'insured'" >
                    <p class="mt-2 text-danger">
                    Please review your PFA before continuing with Down Payment
                    </p>
                    <button @click="openPFAModal" type="button" class="btn btn-info me-2">
                    View Finance Agreement
                    </button>
                </div>
                <div v-else-if="paymentData.payment_details.payment_active">                     
                    <button 
                        @click="props.handleMakePayment()"
                        type="button" class="btn btn-info me-2">
                        Make Payment
                    </button>
                    
                    <button v-if="paymentData.payment_details.current_amount_due_type === 'monthly_payment' && !paymentData.autopay" 
                        @click="handleSetupAutoPay()" type="button" class="btn btn-info me-2">
                        Setup Autopay 
                    </button>
                </div>
                
            </div>

            <!-- Something went wrong -->
            <div v-else class="text-center">
                <p>
                    We are experiencing technical difficulties<br /><br />
                    If this continues, please contact us at <a href="mailto:hello@pavoinsure.com">hello@pavoinsure.com</a>
                </p>
            </div>

        </div>
    </div>
   <!-- PFA Modal -->
<div
  v-if="showPFAModal" class="modal fade show d-block" tabindex="-1" role="dialog" style="background-color: rgba(0, 0, 0, 0.5);">
  <div class="modal-dialog modal-xl modal-dialog-centered" role="document">
    <div class="modal-content" style="border-radius: 12px; overflow: hidden;">
      <div class="modal-header py-2 px-3">
        <h5 class="modal-title">Finance Agreement</h5>
        <button type="button" class="btn-close" @click="showPFAModal = false"></button>
      </div>

      <div class="modal-body p-0" style="max-height: 80vh; overflow: hidden; display: flex; flex-direction: column;">
        <div ref="pdfContainer" class="pdf-container flex-grow-1" style="width: 100%; height: 100%;"></div>
      </div>

      <div class="modal-footer justify-content-center py-3">
        <button class="btn btn-success px-4" :disabled="!canAcknowledge" @click="acknowledgePFA">
          I have read this agreement
        </button>
      </div>
    </div>
  </div>
</div>
</template>