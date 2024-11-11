<script setup>
import router from "@/router";
import { usePaymentStore } from "@/stores/paymentStore";
import { Field, Form, ErrorMessage } from "vee-validate";
import * as yup from "yup";
import { ref, computed } from "vue";

// Loading Stores
const paymentStore = usePaymentStore();
const file = ref(null);
const showFileError = ref(false);
const showBackModal = ref(false);
const showSubmitModal = ref(false);
const submittedData = ref(null);

// Validation and form schema
const schema = yup.object().shape({
    payment: yup.object().shape({
        accountingNumber: yup.string().required().label("Accounting Number"),
        memo: yup.string().required().label("Memo"),
        paymentAmount: yup.string().required().label("Payment Amount"),
        dueDate: yup.string().required().label("Due Date"),
    })
});

const fileName = computed(() => file.value ? file.value.name : "");

// Handle file change event
const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    file.value = selectedFile;
    showFileError.value = false;
};

// Handle file drop event
const handleFileDrop = (event) => {
    const droppedFile = event.dataTransfer.files[0];
    file.value = droppedFile;
    showFileError.value = false;
};

// Trigger file input click
const triggerFileInput = () => {
    document.querySelector('input[type="file"]').click();
};

// Remove the selected file
const removeFile = () => {
    file.value = null;
    showFileError.value = false;
};

// Gets form data on submit and post
const onSubmit = (formData) => {
    if (!file.value) {
        showFileError.value = true;
        return;
    }
    submittedData.value = formData;
    showSubmitModal.value = true;
};

const confirmSubmitAction = () => {
    if (submittedData.value) {
        submittedData.value.payment.statement = file.value;
        // we can add the file upload logic when we are wiring with backend
        paymentStore.savePaymentDetails(submittedData.value);
        showSubmitModal.value = false;
        router.push({ name: "dashboard" });
    }
};

const confirmBack = () => {
    router.push({ name: "dashboard" });
};
</script>


<template>
    <div v-if="paymentStore.getIsPayeeSubmitted && paymentStore.getIsPolicyHolderSubmitted">
        <Form @submit="onSubmit" :validation-schema="schema">
            <div class="row">
                <div class="col-lg-12">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.accountingNumber" class="form-control" />
                        <label>Accounting Number</label>
                        <ErrorMessage class="text-danger" name="payment.accountingNumber" />
                    </div>
                </div>

                <div class="col-lg-12">
                    <div class="form-floating mb-3">
                        <Field type="text" name="payment.memo" class="form-control" />
                        <label>Memo</label>
                        <ErrorMessage class="text-danger" name="payment.memo" />
                    </div>
                </div>

                <div class="col-lg-6 mb-3">
                    <div class="input-group">
                        <span class="input-group-text">$</span>
                        <div class="form-floating">
                            <Field type="text" name="payment.paymentAmount" class="form-control" />
                            <label>Payment Amount</label>
                        </div>
                    </div>
                    <ErrorMessage class="text-danger" name="payment.paymentAmount" />
                </div>

                <div class="col-lg-4">
                    <div class="form-floating mb-3">
                        <Field type="date" name="payment.dueDate" class="form-control" />
                        <label>Due Date</label>
                        <ErrorMessage class="text-danger" name="payment.dueDate" />
                    </div>
                </div>

                <div class="col-lg-6 mb-3">
                    <label>Doc or Statement</label>
                    <div class="border border-2 border-dashed rounded p-3 text-center" @dragover.prevent
                        @drop.prevent="handleFileDrop">
                        <input type="file" ref="fileInput" @change="handleFileChange" hidden />
                        <i class="bi bi-folder fs-3"></i>
                        <p class="mb-0">Drag & drop a file or <a href="#" @click.prevent="triggerFileInput">browse</a>
                        </p>
                    </div>
                    <div v-if="fileName" class="mt-2 text-muted d-flex align-items-center">
                        <span>{{ fileName }}</span>
                        <button type="button" class="btn btn-link ms-3 text-danger p-0" @click="removeFile"
                            aria-label="Remove file">
                            <i class="bi bi-x-circle"></i>
                        </button>
                    </div>
                    <div v-else-if="showFileError" class="text-danger">Statement is a required field</div>
                </div>

                <div class="d-flex justify-content-between align-items-center mb-2 px-5">
                    <button type="button" id="back" class="btn btn-outline-dark" @click="showBackModal = true">
                        <i class="bi bi-arrow-bar-left"></i> Back
                    </button>
                    <button type="submit" id="submitApplicationPolicy" class="btn btn-success">
                        Submit
                    </button>
                </div>
            </div>
        </Form>
        <!-- Back Confirmation Modal -->
        <div class="modal fade" :class="{ show: showBackModal }" style="display: block;" tabindex="-1" role="dialog"
            v-if="showBackModal">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Confirm Navigation</h5>
                        <button type="button" class="btn-close" @click="showBackModal = false"
                            aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p>Are you sure you want to go back? Any unsaved data will be lost.</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" @click="showBackModal = false">Cancel</button>
                        <button type="button" class="btn btn-primary" @click="confirmBack">Yes, Go Back</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Submit Confirmation Modal -->
        <div class="modal fade" :class="{ show: showSubmitModal }" style="display: block;" tabindex="-1" role="dialog"
            v-if="showSubmitModal">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Confirm Submission</h5>
                        <button type="button" class="btn-close" @click="showSubmitModal = false"
                            aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p>Are you sure you want to submit this form?</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" @click="showSubmitModal = false">Cancel</button>
                        <button type="button" class="btn btn-primary" @click="confirmSubmitAction">Yes, Submit</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.custom-floating-label {
    color: rgba(var(--bs-body-color-rgb), .65);
    transform: scale(.85) translateY(-.5rem) translateX(.15rem);
}
</style>
