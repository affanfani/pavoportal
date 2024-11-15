<!-- @format -->

<script setup>
import UsaStates from "@/assets/json/US-states.json";
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import { Field, Form, ErrorMessage } from "vee-validate";
import * as yup from "yup";
import LOBs from "@/assets/json/lob.json";
import Carriers from "@/assets/json/carriers.json";
import {
    sortLOBs,
    sortCarriers,
} from "@/utils/arraySortFind";


// Loading Stores
const paymentStore = usePaymentRequestStore();

// validation and Form scheme
const schema = yup.object().shape({
    payment: yup.object().shape({
        nameInsured: yup.string().label("Name Insured"),
        policyNumber: yup.string().label("Policy Number"),
        carrierName: yup.string().label("Carrier Name"),
        coverageType: yup.string().label("Coverage Type"),
        address: yup.object({
            address1: yup.string().label("Address"),
            city: yup.string().label("City"),
            state: yup.string().label("State"),
            zipCode: yup.string().label("Zip Code"),
        }),
        email: yup.string().required().label("Email"),
        effectiveDate: yup.string().required().label("Effective Date"),
        description: yup.string().label("Description"),
    })
});

const openPaymentDetailsForm = () => {
    var paymentDetailsBtn = document.getElementById("paymentDetailsBtn");
    paymentDetailsBtn.click();
}

// Gets form data on submit and post
const onSubmit = (formData) => {
    paymentStore.savePolicyHolderData(formData.payment);
    openPaymentDetailsForm();
}
</script>


<template>
    <div v-if="paymentStore.getIsPayeeSubmitted">
        <Form @submit="onSubmit" :validation-schema="schema">
            <div class="row">
                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.nameInsured" class="form-control" />
                        <label>Name Insured</label>
                        <ErrorMessage class="text-danger" name="payment.nameInsured" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.policyNumber" class="form-control" />
                        <label>Policy Number</label>
                        <ErrorMessage class="text-danger" name="payment.policyNumber" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.carrierName" class="form-control" />
                        <!--<Field name="payment.carrierName" as="select" class="form-select">
                            <option v-for="(option, key) in sortCarriers(Carriers)" :key="key"
                                :value="option.carrier_uid">
                                {{ option.carrier_name }}
                            </option>
                        </Field>-->
                        <label>Carrier Name</label>
                        <ErrorMessage class="text-danger" name="payment.carrierName" />
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.coverageType" class="form-control" />
                        <!--<Field name="payment.coverageType" class="form-select" as="select">
                            <option v-for="(option, key) in sortLOBs(LOBs)" :key="key" :value="option.lob_uid">
                                {{ option.lob_name }}
                            </option>
                        </Field>-->
                        <label>Coverage Type</label>
                        <ErrorMessage class="text-danger" name="payment.coverageType" />
                    </div>
                </div>

                <h6>Policyholder Mailing Address</h6>

                <div class="col-lg-12 mb-3">
                    <div class="input-group">
                        <span class="input-group-text"><i class="bi bi-geo-alt"></i></span>
                        <div class="form-floating">
                            <Field type="text" name="payment.address.address1" class="form-control" />
                            <label>Address</label>
                        </div>
                    </div>
                    <ErrorMessage class="text-danger" name="payment.address.address1" />
                </div>

                <div class="col-lg-4">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.address.city" class="form-control" />
                        <label>City</label>
                        <ErrorMessage class="text-danger" name="payment.address.city" />
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="form-floating mb-3">
                        <Field name="payment.address.state" as="select" class="form-select" id="insuredAddressState">
                            <option v-for="(state, key) in UsaStates" :key="key" :value="state.value">
                                {{ state.text }}
                            </option>
                        </Field>
                        <label>State / Province</label>
                        <ErrorMessage class="text-danger" name="payment.address.state" />
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.address.zipCode" class="form-control" />
                        <label>ZIP / Postal code</label>
                        <ErrorMessage class="text-danger" name="payment.address.zipCode" />
                    </div>
                </div>

                <div class="col-lg-6 mb-3">
                    <div class="input-group">
                        <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                        <div class="form-floating">
                            <Field type="email" name="payment.email" class="form-control" />
                            <label>Email</label>
                        </div>
                    </div>
                    <ErrorMessage class="text-danger" name="payment.email" />
                </div>

                <div class="col-lg-4">
                    <div class="form-floating mb-3">
                        <Field type="date" name="payment.effectiveDate" class="form-control" />
                        <label>Effective Date</label>
                        <ErrorMessage class="text-danger" name="payment.effectiveDate" />
                    </div>
                </div>

                <div class="col-lg-12">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.description" class="form-control" />
                        <label>Payment details or description</label>
                        <ErrorMessage class="text-danger" name="payment.description" />
                    </div>
                </div>

                <!-- Submit button -->
                <div class="col text-center">
                    <button type="submit" id="submitApplicationPolicy" class="btn btn-primary mt-2">
                        Next <i class="bi bi-arrow-bar-down"></i>
                    </button>
                </div>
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
