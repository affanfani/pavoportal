<script setup>
import { computed, ref, reactive, watch } from "vue";
import { Form, Field, ErrorMessage } from "vee-validate";
import { formatCurrency } from "@/utils/format";
import { useApplicationStore } from "@/stores/applicationStore";
import { useToastStore } from "@/stores/toastStore";
import { useAuthStore } from "@/stores/authStore";
import { useFileUploadStore } from "@/stores/fileUploadStore";
import SignaturesForm from "@/components/Signatures/SignaturesForm.vue";
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();
const fileUpload = useFileUploadStore();
const toastStore = useToastStore();
const authStore = useAuthStore();

// get user signature
const userSignature = ref(authStore.getAuthUser.signatureFile);

// refs and reactive
const signatureRequest = ref(false);
const signaturesFormRef = ref(null);
const quoteSend = ref(false);
const selectedQuote = ref("");
const emailQuotesSelected = ref(false);

// validation and Form scheme
const validationSchema = yup.object({
  EmailQuotesEmail: yup.string().email().required().label("Email for Quotes"),
});

const props = defineProps({
  applicationData: {
    type: Object,
  },
  financeDetails: {
    type: Object,
  },
});

const emit = defineEmits(["update-finance"]);
const localFinanceDetails = reactive({ ...props.financeDetails });
watch(
  localFinanceDetails,
  (newDetails) => {
    emit("update-finance", newDetails);
  },
  { deep: true }
);

const filteredQuotes = computed(() => {
  return props.applicationData.quotes.filter((quote) => quote.verified);
});

const isQuoteAccepted = () => {
  if (selectedQuote.value === "") {
    return false;
  }
  return true;
};

const isEmailQuotesSelected = () => {
  if (emailQuotesSelected.value) {
    return true;
  }
  return false;
};

const isSelected = (quoteUID) => {
  if (
    selectedQuote.value != "None Selected" &&
    selectedQuote.value == quoteUID
  ) {
    return true;
  }
  return false;
};

const isSending = (quoteUID) => {
  if (selectedQuote.value == quoteUID && quoteSend.value) {
    return true;
  }
  return false;
};

const getImageUrl = (providerShortName) => {
  switch (providerShortName) {
    case "capital":
      return capital;
    case "stetson":
      return stetson;
    case "agile":
      return agile;
    default:
      return "";
  }
};

const imageStyle = () => {
  return {
    maxWidth: "50%",
    maxHeight: "75px",
  };
};

const handleSelectQuote = (quoteUID) => {
  selectedQuote.value = quoteUID;
};

const handleSignQuote = async () => {
  // check Required signature
  if (!(await signaturesFormRef.value.signatureCheck())) {
    return;
  }

  quoteSend.value = true;

  // Go back to prev view
  signatureRequest.value = false;

  if (signaturesFormRef.value.selectedSignatureOption !== "signatureExists") {
    // Check and Get Signature File
    const signatureFile = await signaturesFormRef.value.getSignatureFile();

    // upload Signature File
    const signFileName = await fileUpload.uploadFile(signatureFile);

    // attach signature to UserEmail
    const signUploaded = await fileUpload.uploadSignAgent(signFileName);

    // If Signature File is null, show error
    if (signFileName === null || signUploaded === null) {
      toastStore.showToastNotification(
        "Signature Error",
        "We are having issues with your Signature.  Please reload and try again, if issues continue, contact us at hello@pavoinsure.com"
      );
      return;
    }
  }

  await applicationStore.acceptQuote(selectedQuote.value);

  for (let quote of props.applicationData.quotes) {
    if (quote.uid === selectedQuote.value) {
      localFinanceDetails.quoteAccepted = true;
      localFinanceDetails.amountFinanced = quote.quoteTerms.amountFinanced;
      localFinanceDetails.dueAtSigning = quote.quoteTerms.dueAtSigning;
      localFinanceDetails.numberOfPayments = quote.quoteTerms.numberOfPayments;
      localFinanceDetails.paymentAmount = quote.quoteTerms.paymentAmount;
    }
  }
  emit("update-finance", localFinanceDetails);
};

const handleChangeQuote = () => {
  selectedQuote.value = "";
  quoteSend.value = false;
  signatureRequest.value = false;
};

const handlePrepareSignature = () => {
  signatureRequest.value = true;
};

const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
};

const handleCancelSelection = () => {
  selectedQuote.value = "";
  localFinanceDetails.quoteAccepted = false;
};

const handleEmailQuotes = () => {
  emailQuotesSelected.value = true;
};

const handleSendQuotes = async (formData) => {
  await applicationStore.sendQuotes(
    props.applicationData.uid,
    formData.EmailQuotesEmail
  );
  emailQuotesSelected.value = false;
};
</script>

<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Quotes</div>
      <div class="float-end main-text mt-2">
        <i>All Quotes are subject to review</i>
      </div>
    </h5>
    <div class="card-body">
      <!-- Display Signatures -->
      <div v-if="signatureRequest" class="p-3 col-lg-6">
        <p>
          Thank you for choosing the paperless premium finance option. The
          fastest and most convenient way to finance your policies.
        </p>
        <SignaturesForm class="my-4" ref="signaturesFormRef" />
        <p>
          By clicking " Sign Now " you are submiting this Finance Agreement to
          us for processing and acceptance.
        </p>
        <button
          @click="handleChangeQuote()"
          type="button"
          class="btn btn-secondary me-5"
        >
          Change Quote
        </button>
        <button
          @click="handleSignQuote()"
          type="button"
          class="btn btn-primary ms-5"
        >
          Sign Now
        </button>
      </div>

      <!-- Display Select Quote options -->
      <div
        v-else-if="
          applicationData &&
          applicationData.quotes.length > 0 &&
          filteredQuotes.length > 0 &&
          signatureRequest == false
        "
      >
        <div class="row justify-content-center">
          <div
            v-for="quote in filteredQuotes"
            :key="quote.uid"
            class="col-lg-4"
          >
            <div class="card my-2 boxShadow text-center position-relative">
              <div
                v-if="isQuoteAccepted() && !isSelected(quote.uid)"
                class="card disabled-overlay"
              ></div>
              <div
                v-if="isSending(quote.uid)"
                class="card disabled-overlay d-grid align-items-center justify-content-center"
              >
                <div class="text-center">
                  <div class="spinner-grow text-success mt-3" role="status">
                    <span class="visually-hidden"></span>
                  </div>
                </div>
              </div>
              <div class="card-body">
                <h5 class="card-title" style="height: 75px">
                  <img
                    :src="getImageUrl(quote.providerShortName)"
                    alt="Provider Image"
                    :style="imageStyle()"
                  />
                </h5>

                <ul class="list-unstyled mt-3">
                  <li>
                    Down Payment :
                    {{ formatCurrency(quote.quoteTerms.dueAtSigning) }}
                  </li>
                  <li>
                    Number of Payments :
                    {{ quote.quoteTerms.numberOfPayments }}
                  </li>
                  <li>
                    Monthly installments :
                    {{ formatCurrency(quote.quoteTerms.paymentAmount) }}
                  </li>
                </ul>
                <ul class="list-inline p-0 my-0">
                  <li class="list-inline-item">
                    <button
                      @click="handleSelectQuote(quote.uid)"
                      type="button"
                      class="btn btn-primary"
                      :id="'selectQuoteButton_' + quote.uid"
                      v-if="!isSelected(quote.uid)"
                    >
                      Select Quote
                    </button>
                  </li>
                  <li class="list-inline-item mt-2">
                    <button
                      @click="handlePrepareSignature()"
                      type="button"
                      class="btn btn-primary"
                      :id="'SignQuoteButton_' + quote.uid"
                      v-if="isSelected(quote.uid)"
                    >
                      Paperless Processing
                    </button>
                  </li>
                  <li class="list-inline-item mt-2">
                    <button
                      @click="
                        handleDownloadQuote(quote.agreements.unsigned.url)
                      "
                      type="button"
                      class="btn btn-primary"
                      :id="'DownloadQuoteButton_' + quote.uid"
                      v-if="isSelected(quote.uid)"
                    >
                      Download/View Quote
                    </button>
                  </li>
                </ul>
                <p class="mt-2 mb-0 main-text">
                  &nbsp;<a
                    class="btn btn-sm p-0 s-text mt-2"
                    v-if="isSelected(quote.uid)"
                    @click="handleCancelSelection()"
                    >Cancel Selection</a
                  >
                </p>
              </div>
            </div>
          </div>
        </div>
        <div class="row justify-content-center">
          <div class="col-lg-4 text-center mt-3">
            <Form
              @submit="handleSendQuotes"
              :validation-schema="validationSchema"
              v-if="isEmailQuotesSelected() && !isQuoteAccepted()"
              class="d-flex flex-column"
            >
              <div class="d-flex flex-grow-1">
                <div class="form-floating flex-grow-1">
                  <Field
                    :value="applicationData.insuredSignatureEmail"
                    name="EmailQuotesEmail"
                    id="EmailQuotesEmail"
                    class="form-control"
                    placeholder="Email for Quotes"
                  />
                  <label for="EmailQuotesEmail">Email for Quotes</label>
                </div>
                <button type="submit" class="btn btn-info ms-2">Send</button>
              </div>
              <ErrorMessage class="text-danger" name="EmailQuotesEmail" />
            </Form>
            <ul class="list-inline p-0 m-0">
              <li class="list-inline-item">
                <button
                  @click="handleEmailQuotes()"
                  type="button"
                  class="btn btn-info"
                  v-if="!isQuoteAccepted() && !isEmailQuotesSelected()"
                >
                  Email Quotes
                </button>
              </li>

              <!-- <li class="list-inline-item">
          <button
            @click="handleDownloadQuotes()"
            type="button"
            class="btn btn-info"
            v-if="!isQuoteAccepted()"
          >
            Download Quotes
          </button>
        </li> -->
            </ul>
          </div>
        </div>
      </div>
      <div v-else>
        <div class="alert alert-warning text-center" role="alert">
          Hi, Your case requires a closer look to get you the world's best
          premium financing solution. The PAVO team is ready to assist, so
          contact us at
          <a target="_blank" href="mailto:hello@pavoinsure.com">
            hello@pavoinsure.com
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alert.alert-warning {
  max-width: 480px;
  margin: auto;
}
</style>
