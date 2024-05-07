<script setup>
import { computed, ref, reactive, watch } from "vue";
import { Form, Field, ErrorMessage } from "vee-validate";
import { formatCurrency } from "@/utils/format";
import { useApplicationStore } from "@/stores/applicationStore";
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import * as yup from "yup";

// validation and Form scheme
const validationSchema = yup.object({
  EmailQuotesEmail: yup.string().email().required().label("Email for Quotes"),
});

// Loading Stores
const applicationStore = useApplicationStore();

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

function emitUpdate() {
  emit("update-finance", localDetails);
}

const filteredQuotes = computed(() => {
  return props.applicationData.quotes.filter((quote) => quote.verified);
});

const quoteSend = ref(false);
const selectedQuote = ref("");
const emailQuotesSelected = ref(false);

const isQuoteSelected = () => {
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
  quoteSend.value = true;
  await applicationStore.acceptQuote(selectedQuote.value);

  for (let quote of props.applicationData.quotes) {
    if (quote.uid === selectedQuote.value) {
      localFinanceDetails.quoteSelected = true;
      localFinanceDetails.amountFinanced = quote.quoteTerms.amountFinanced;
      localFinanceDetails.dueAtSigning = quote.quoteTerms.dueAtSigning;
      localFinanceDetails.numberOfPayments = quote.quoteTerms.numberOfPayments;
      localFinanceDetails.paymentAmount = quote.quoteTerms.paymentAmount;
    }
  }
  emit("update-finance", localFinanceDetails);
};

const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
};

const handleCancelSelection = () => {
  selectedQuote.value = "";
  localFinanceDetails.quoteSelected = false;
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
  <div class="card mt-4 mb-5 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Quotes</div>
      <div class="float-end main-text mt-2">
        <i>All Quotes are subject to review</i>
      </div>
    </h5>
    <div class="card-body">
      <div
        v-if="
          applicationData &&
          applicationData.quotes.length > 0 &&
          filteredQuotes.length > 0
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
                v-if="isQuoteSelected() && !isSelected(quote.uid)"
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
                  <li class="list-inline-item">
                    <button
                      @click="handleSignQuote()"
                      type="button"
                      class="btn btn-primary"
                      :id="'SignQuoteButton_' + quote.uid"
                      v-if="isSelected(quote.uid)"
                    >
                      Send for Signatures
                    </button>
                  </li>
                  <li class="list-inline-item">
                    <button
                      @click="
                        handleDownloadQuote(quote.agreements.unsigned.url)
                      "
                      type="button"
                      class="btn btn-primary"
                      :id="'DownloadQuoteButton_' + quote.uid"
                      v-if="isSelected(quote.uid)"
                    >
                      Download Quote
                    </button>
                  </li>
                </ul>
                <p class="mt-2 mb-0 main-text">
                  &nbsp;<a
                    class="btn btn-sm p-0 s-text"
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
              v-if="isEmailQuotesSelected() && !isQuoteSelected()"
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
                  v-if="!isQuoteSelected() && !isEmailQuotesSelected()"
                >
                  Email Quotes
                </button>
              </li>

              <!-- <li class="list-inline-item">
          <button
            @click="handleDownloadQuotes()"
            type="button"
            class="btn btn-info"
            v-if="!isQuoteSelected()"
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
