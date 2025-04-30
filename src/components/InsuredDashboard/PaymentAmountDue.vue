<script setup>
import { defineProps, onBeforeMount, ref } from 'vue';
import { formatCurrency } from "@/utils/format";
import { useInsuredStore } from "@/stores/insuredStore";
import { boolean } from 'yup';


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
        type: boolean,
        default: false
    }
});

const insuredStore = useInsuredStore();
const paymentData = ref(null);
const customPaymentData = ref(null);
onBeforeMount(async () => {
    paymentData.value = insuredStore.getApplicationPaymentData;
    customPaymentData.value = insuredStore.getApplicationCustomPaymentData;
});

console.log("-->", paymentData);

</script>

<template>
    <div class="card my-2 flex-fill">
        <div class="card-body">
            <h6 class="subTitle mb-3">
                Amount Due
            </h6>
            <div class="text-center" v-if="paymentData.monthlyDownAmount.amount > 0">

                <h2 class="mb-1" v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.monthlyDownAmount.amount) }}</h2>
                <h2 class="mb-1" v-else>{{
                    formatCurrency(paymentData.monthlyDownAmount.amount) }}
                </h2>
                <!-- <div class="mb-2">
                <span v-if="paymentData.downAmount.amount > 0">Down Payment</span>
                </div> -->
                <p>
                <div class="mb-2"><b>Due Date: Now</b></div>
                <span>Down payment ({{ formatCurrency(paymentData.downAmount.amount) }}) + First installment ({{
                    formatCurrency(paymentData.monthlyAmount.amount) }})</span>
                </p>
                <p></p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <button v-else @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment
                </button>
            </div>

            <div class="text-center" v-else-if="paymentData.downAmount.amount > 0">

                <h2 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.downAmount.amount) }}</h2>
                <h2 v-else>{{
                    formatCurrency(paymentData.downAmount.amount) }}
                </h2>
                <div class="mb-2">
                    Down Payment
                </div>
                <p>
                    <b>Due Date:
                        <span>Now</span>
                    </b>
                    <br>
                </p>
                <p></p>
                <button @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment
                </button>
                

            </div>
            

            <div class="text-center"
                v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && paymentData.payment_details.autopay">
                <h3 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.monthlyAmount.amount) }}</h3>
                <h3 v-else>{{
                    formatCurrency(paymentData.monthlyAmount.amount) }}</h3>
                <p>
                    No action required!<br />
                    Your payment has been scheduled.
                </p>
            </div>

            <div class="text-center" v-else-if="paymentData.lateAmount.amount > 0">

                <h2 v-if="customPaymentData" class="text-danger">{{
                    formatCurrency(customPaymentData.lateAmount.amount) }}</h2>
                <h2 v-else class="text-danger">{{
                    formatCurrency(paymentData.lateAmount.amount) }}
                </h2>
                <div class="mb-2">
                    Late Payment
                </div>
                <p>
                    <b>Due Date:
                        <span>Now</span>
                    </b>
                    <br>
                </p>
                <p></p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <button v-else @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment 
                </button>
            </div>
            
            <div class="text-center" v-else-if="paymentData.monthlyDownAmount.amount > 0">

                <h2 class="mb-1" v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.downAmount.amount) }}</h2>
                <h2 class="mb-1" v-else>{{
                    formatCurrency(paymentData.downAmount.amount) }}
                </h2>
                <div class="mb-2">
                    <span v-if="paymentData.downAmount.amount > 0">Down Payment</span>
                </div>
                <p>
                <div class="mb-2"><b>Due Date: Now</b></div>
                <span>Monthly payment of {{ formatCurrency(paymentData.monthlyAmount.amount) }} is due on {{
                    paymentData.monthlyDueDate }}</span>
                </p>
                <p></p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <button v-else @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment 
                </button>
            </div>
            
            <div class="text-center" v-else-if="paymentData.status === 'pendingApproval'">
                <h5 class="mb-3 mt-4">Please check back in a couple of days!</h5>
                <p class="mb-3">
                    Your Down Payment has been received and your loan is pending approval.
                </p>
                <p>
                    Once approved, you will be able to set up Autopay or make individual payments towards your
                    monthly amount due.
                </p>
            </div>

            <div class="text-center" v-else-if="paymentData.status === 'quoteAccepted' && paymentData.dp_collected === true">
                <h5 class="mb-3 mt-4">Awaiting Signature</h5>
                <p class="mb-3">
                    We are waiting for the insured to sign the finance agreement.
                </p>
                <p>
                    Once signed, this will be send to the Finance Company for activation.
                </p>
            </div>
            
            <div class="text-center"
                v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && !paymentData.payment_details.autopay">
                <div class="mb-3 heading">
                    Amount Due
                </div>
                <h3 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.monthlyAmount.amount) }}</h3>
                <h3 v-else>{{
                    formatCurrency(paymentData.monthlyAmount.amount) }}</h3>
                <p><b>Due Date:{{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</b></p>
                <div class="d-flex gap-4">
                    <button @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                        Make Payment 
                    </button>
                    <button v-if="paymentData.provider !== 'FIRSTLink'" @click="handleSetupAutoPay()" type="button" class="btn btn-info me-2">
                        Setup Autopay 
                    </button>
                </div>
            </div>
            
            <div class="text-center" v-else-if="paymentData.totalAmount.amount > 0">

                <h2 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.totalAmount.amount) }}</h2>
                <h2 v-else>{{
                    formatCurrency(paymentData.totalAmount.amount) }}
                </h2>
                <div class="mb-2">
                    <span v-if="paymentData.downAmount.amount > 0">Down Payment</span>
                    <span v-if="paymentData.lateAmount.amount > 0">
                        <span v-if="paymentData.downAmount.amount > 0"> + </span>
                        Late Payment
                    </span>
                    <span>
                        <span v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0">
                            +
                        </span>
                        Monthly Payment
                    </span>
                </div>
                <p>
                    <b>Due Date:
                        <span
                            v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0">Now</span>
                        <span v-else>{{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</span>
                    </b>
                    <br>
                    <span v-if="paymentData.downAmount.amount > 0 || paymentData.lateAmount.amount > 0"> of 
                        which {{
                            formatCurrency(paymentData.monthlyAmount.amount) }} is due on {{
                            paymentData.monthlyDueDate
                        }}</span>
                </p>
                <p></p>
                <div v-if="props.showPaymentSign">You have document(s) to sign before you can make a payment</div>
                <button v-else @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment
                </button>
            </div>
            <div class="text-center"
                v-else-if="['quoteAccepted', 'pendingApproval'].includes(paymentData.status) && paymentData.payment_details.number_of_monthly_payments_past_due > 0">
                <div class="mb-3 heading">
                    Amount Due <br />
                    ( {{ paymentData.status === 'pendingApproval' ? '' : 'Down Payment + ' }}{{
                        paymentData.payment_details.number_of_monthly_payments_past_due }} Monthly Payment(s) )
                </div>
                <h2 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.payment_details.amount) }}</h2>
                <h2 v-else>{{
                    formatCurrency(paymentData.payment_details.amount) }}</h2>
                <button @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment
                </button>
            </div>
            <div class="text-center" v-else-if="paymentData.status === 'quoteAccepted'">
                <div v-if="props.showPaymentSign">
                    <h5 class="mb-3 mt-4">Please sign!</h5>
                    <p class="mb-3">
                        You have document(s) to sign before your financing can be approved.
                    </p>
                </div>
            </div>
            <div class="text-center" v-else-if="!paymentData.payment_details.due_date">
                <p>
                    No more payments due.
                </p>
            </div>
            <div class="text-center"
                v-else-if="(paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && paymentData.payment_details.autopay">
                <div class="mb-3 heading">
                    Amount Due
                </div>
                <h3 v-if="customPaymentData">{{
                    formatCurrency(customPaymentData.payment_details.amount) }}</h3>
                <h3 v-else>{{
                    formatCurrency(paymentData.payment_details.amount) }}</h3>
                <p><b>Due Date: {{ new Date(paymentData.monthlyDueDate).toLocaleDateString("en-US") }}</b></p>
                <button v-if="paymentData.payment_details.number_of_monthly_payments_past_due > 1"
                    @click="props.handleMakePayment()" type="button" class="btn btn-info me-2">
                    Make Payment 
                </button>
                <p v-else>
                    No action required!<br />
                    Your payment has been scheduled.
                </p>
            </div>
            <div class="text-center" v-else-if="paymentData.status === 'pendingApproval'">
                <h5 class="mb-3 mt-4">Please check back in a couple of days!</h5>
                <p class="mb-3">
                    Your Down Payment has been received and your loan is pending approval.
                </p>
                <p>
                    Once approved, you will be able to set up Autopay or make individual payments towards your
                    monthly 
                    amount due.
                </p>
            </div>
        </div>

    </div>
</template>