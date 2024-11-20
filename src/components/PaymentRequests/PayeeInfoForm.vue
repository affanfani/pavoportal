<!-- @format -->

<script setup>
import { ref, computed } from "vue";
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import { Field, Form, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const paymentStore = usePaymentRequestStore();


const paymentTypes = [
    "InBound",
    "OutBound",
    "Collections"
]

const categories = [
    "Carrier",
    "Broker",
    "WholeSaler",
    "Insured",
    "GA / MGA / Program Manager",
    "Finance Co",
    "Vendor",
    "Other",
]

const transactions = [
    "New Business",
    "Endoresment/MTA",
    "Cancellation",
    "Cancel Rewrite",
    "Reinstatement",
    "Fees",
    "Taxes",
    "Other"
]

const transactionTypes = [
    "Full Payment",
    "Deposit Premium",
    "Additional Premium",
    "Return Premium"
]

// validation and Form scheme
const schema = yup.object().shape({
    payment: yup.object().shape({
        paymentType: yup.string().required().label("Payment Type"),
        category: yup.string().required().label("Category"),
        transaction: yup.string().required().label("Transaction"),
        transactionType: yup.string().required().label("Transaction Type"),
        companyName: yup.string().required().label("Company Name"),
        contactName: yup.string().required().label("Contact Name"),
        contactEmail: yup.string().required().label("Contact Email"),
        phoneNumber: yup
            .string()
            .required("Phone Number is required")
            .label("Phone Number"),
    }),
});

// Phone Number Formatter
const rawPhoneNumber = ref("");
const formattedPhoneNumber = computed({
    get: () => {
        const digitsOnly = rawPhoneNumber.value.replace(/\D/g, "");
        if (digitsOnly.length >= 10) {
            const areaCode = digitsOnly.slice(0, 3);
            const firstPart = digitsOnly.slice(3, 6);
            const secondPart = digitsOnly.slice(6, 10);
            return `(${areaCode}) ${firstPart} ${secondPart}`;
        } else {
            return digitsOnly;
        }
    },
    set: (newValue) => {
        rawPhoneNumber.value = newValue;
    },
});

const openPolicyHolderForm = () => {
    var policyInfoBtn = document.getElementById("policyHolderInfoBtn");
    policyInfoBtn.click();
}

// Gets form data on submit and post
function onSubmit(formData) {
    paymentStore.savePayeeData(formData.payment);
    openPolicyHolderForm();
}
</script>


<template>
    <div>
        <Form @submit="onSubmit" :validation-schema="schema">
            <div class="row">
                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field name="payment.paymentType" class="form-select" as="select">
                            <option v-for="option in paymentTypes" :key="option" :value="option">
                                {{ option }}
                            </option>
                        </Field>
                        <label>Payment Type</label>
                        <ErrorMessage class="text-danger" name="payment.paymentType" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field name="payment.category" class="form-select" as="select">
                            <option v-for="option in categories" :key="option" :value="option">
                                {{ option }}
                            </option>
                        </Field>
                        <label>Category</label>
                        <ErrorMessage class="text-danger" name="payment.category" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field name="payment.transaction" class="form-select" as="select">
                            <option v-for="option in transactions" :key="option" :value="option">
                                {{ option }}
                            </option>
                        </Field>
                        <label>Transaction</label>
                        <ErrorMessage class="text-danger" name="payment.transaction" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field name="payment.transactionType" class="form-select" as="select">
                            <option v-for="option in transactionTypes" :key="option" :value="option">
                                {{ option }}
                            </option>
                        </Field>
                        <label>Transaction Type</label>
                        <ErrorMessage class="text-danger" name="payment.transactionType" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.companyName" class="form-control" />
                        <label>Company Name</label>
                        <ErrorMessage class="text-danger" name="payment.companyName" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.contactName" class="form-control" />
                        <label>Contact Name</label>
                        <ErrorMessage class="text-danger" name="payment.contactName" />
                    </div>
                </div>

                <div class="col-lg-6 mb-3">
                    <div class="input-group">
                        <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                        <div class="form-floating">
                            <Field type="email" name="payment.contactEmail" class="form-control" />
                            <label>Contact Email</label>
                        </div>
                    </div>
                    <ErrorMessage class="text-danger" name="payment.contactEmail" />
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field name="payment.phoneNumber" v-slot="{ field }">
                            <input v-bind="field" maxlength="10" @input="formattedPhoneNumber = $event.target.value"
                                :value="formattedPhoneNumber" name="payment.phoneNumber" class="form-control" />
                        </Field>
                        <label>Phone Number</label>
                        <ErrorMessage class="text-danger" name="payment.phoneNumber" />
                    </div>
                </div>

            </div>

            <!-- Submit button -->
            <div class="col text-center">
                <button type="submit" id="submitApplicationPolicy" class="btn btn-primary mt-2">
                    Next <i class="bi bi-arrow-bar-down"></i>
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
