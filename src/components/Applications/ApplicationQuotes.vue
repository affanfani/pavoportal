<!-- @format -->

<script setup>
import { computed, ref, onMounted } from "vue";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";
import { formatCurrency } from "@/utils/format";
import { useApplicationStore } from "@/stores/applicationStore";
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";

// validation and Form scheme
const validationSchema = yup.object({
  EmailQuotesEmail: yup
    .string()
    .email()
    .required()
    .label("Email for Quotes"),
});

// Loading Stores
const applicationStore = useApplicationStore();

const props = defineProps(["applicationData"]);

const filteredQuotes = computed(() => {
  return props.applicationData.quotes.filter(quote => quote.verified);
});

const quoteSelected = ref(false);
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
  console.log(selectedQuote.value);
  if (selectedQuote.value != "None Selected" && selectedQuote.value == quoteUID) {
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
    maxHeight: "75px"
  };
};

const handleSelectQuote = (quoteUID) => {
  selectedQuote.value = quoteUID;  
};

const handleSignQuote = () => {
  applicationStore.acceptQuote(selectedQuote.value)
};

const handleDownloadQuote = (url) => {
  window.open(url, '_blank');
};

const handleCancelSelection = () => {
  selectedQuote.value = "";  
  quoteSelected.value = false;
};

const handleEmailQuotes = () => {
  emailQuotesSelected.value = true;
};

const handleSendQuotes = async (formData) => {
  await applicationStore.sendQuotes(props.applicationData.uid, formData.EmailQuotesEmail)
  emailQuotesSelected.value = false;
};

onMounted(() => {
  console.log("applicationData");
  console.log(props.applicationData);
});

</script>

<template>
  <div class="row justify-content-center" v-if="applicationData && applicationData.quotes.length > 0">
    <div v-for="quote in filteredQuotes" :key="quote.uid" class="col-lg-4">
      <div class="card my-2 boxShadow text-center position-relative">
        <div v-if="isQuoteSelected() && !isSelected(quote.uid)" class="card disabled-overlay"></div>
        <div class="card-body">
          <h5 class="card-title" style="height: 75px">
            <img :src="getImageUrl(quote.providerShortName)" alt="Provider Image" :style="imageStyle()">
          </h5>
    
          <ul class="list-unstyled mt-3">
            <li>
              Down Payment :
              {{
                formatCurrency(
                  quote.quoteTerms.dueAtSigning
                )
              }}
            </li>
            <li>
              Number of Payments :
              {{ quote.quoteTerms.numberOfPayments }}
            </li>
            <li>
              Monthly installments :
              {{
                formatCurrency(
                  quote.quoteTerms.paymentAmount
                )
              }}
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
                Sign Quote
              </button>
            </li>
            <li class="list-inline-item">
              <button
                @click="handleDownloadQuote(quote.agreements.unsigned.url)"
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
            &nbsp;<a class="btn btn-sm p-0 s-text" v-if="isSelected(quote.uid)" @click="handleCancelSelection()">Cancel Selection</a>
          </p>
        </div>
     </div>
    </div>
    <div class="col-lg-4 text-center mt-3">
      <Form @submit="handleSendQuotes" :validation-schema="validationSchema" v-if="isEmailQuotesSelected()" class="d-flex flex-column">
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
          <button
            type="submit"
            class="btn btn-info ms-2"
          >
            Send
          </button>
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
  
  
</template>