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
import input1 from "@/assets/img/input1.png";
import siuprem from "@/assets/img/siuprem.png";
import firstlink from "@/assets/img/firstlink.png";
import * as yup from "yup";
import { DOCUMENT_ANALYSIS_RESULT, FILE_TYPE_NO_ALLOWED, FILE_SIZE_NO_ALLOWED } from "@/constants/app";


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
const activeQuote = ref(null);
const selectedDownPaymentType = ref('');
const fileRequired = ref(false);
const selectedFile = ref(null);
const isUpdating = ref(false);
const isGlobalLoading = ref(false);
const showChangeProviderModal = ref(false);

const selectedFileName = computed(() => selectedFile.value?.name || "");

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

const policy = ref({
  intermediary: null,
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

const isSending = (quoteUid) => {
  if (selectedQuote.value == quoteUid && quoteSend.value) {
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
    case "input1":
      return input1;
    case "siuprem":
      return siuprem;
    case "FIRSTLink":
      return firstlink;
    default:
      return "";
  }
};

const imageStyle = (providerShortName, height) => {
  if (providerShortName == "stetson") {
    return {
      maxWidth: "80%",
      maxHeight: height,
    }
  } else if (providerShortName == "input1") {
    return {
      maxWidth: "90%",
      maxHeight: height,
    }
  }
  return {
    maxWidth: "50%",
    maxHeight: height,
  };
};

const handleSelectQuote = (quoteUid) => {
  selectedQuote.value = quoteUid;
  signatureRequest.value = true;
};

const setActiveQuote = (quoteUid) => {
  activeQuote.value = quoteUid;
};

const processSelectedFile = (file) => {
  if (file) {
    // Validate file type - only PDF allowed
    if (file.type !== 'application/pdf') {
      toastStore.showToastNotification("File Error", FILE_TYPE_NO_ALLOWED);
      selectedFile.value = null;
      return;
    }
    selectedFile.value = file;
  }
}
const onFileUpload = async (event) => {
  processSelectedFile(event.target.files[0]);  
};

const handleSignQuote = async () => {
  // check Required signature
  if (!activeQuote.value) { console.log('This is if')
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

    if (selectedDownPaymentType.value === 'agency-comfirm') {
      await applicationStore.acceptQuote(props.applicationData.uid, selectedQuote.value, "quoteAccepted", false , true);
    }
    else {
      await applicationStore.acceptQuote(props.applicationData.uid, selectedQuote.value, "quoteAccepted", false, false);
    }
  }
  else {
    if (!selectedFile.value) {
      fileRequired.value = true;
      return
    }

    // Start loading states
    isUpdating.value = true;
    isGlobalLoading.value = true;

    try {
      const newFileName = 'FinanceAgreement_' + activeQuote.value + "_signed" + selectedFile.value.name.slice(selectedFile.value.name.lastIndexOf('.'));
      const renamedFile = new File([selectedFile.value], newFileName, { type: selectedFile.value.type });

      // Get the provider from the active quote
      const activeQuoteData = props.applicationData.quotes.find(q => q.uid === activeQuote.value);
      const provider = activeQuoteData?.providerShortName || '';

      const signedPfaName = await fileUpload.upload_to_temp_bucket(renamedFile, props.applicationData.uid, provider);
      if (!signedPfaName?.uuid) {
        toastStore.showToastNotification(
          "File Upload Error",
          "We are having issues with uploading your Financing Agreement. Please reload and try again."
        );
        isUpdating.value = false;
        isGlobalLoading.value = false;
        return;
      }
      const file_uuid = signedPfaName.uuid;

      // Polling to wait for the analysis to finish
      let status = null;
      const maxAttempts = 20;
      const delay = 3000;

      for (let i = 0; i < maxAttempts; i++) {
        status = await fileUpload.getFileStatus(file_uuid);
        if (status?.status && status.status !== "pending") {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Depending on the state, execute acceptQuote
      if (status?.status === "success") {
          if (selectedDownPaymentType.value === 'agency-comfirm') {
            await applicationStore.acceptQuote(props.applicationData.uid, activeQuote.value, "pendingApproval", true, true);
          }
          else {
            await applicationStore.acceptQuote(props.applicationData.uid, activeQuote.value, "quoteAccepted", true, false);
          }
      } else {
        // Use user_message from API response if available, otherwise fall back to generic message
        const errorMessage = status?.result?.user_message || DOCUMENT_ANALYSIS_RESULT;
        toastStore.showToastNotification("File Analysis Error", errorMessage);
        isUpdating.value = false;
        isGlobalLoading.value = false;
        return;
      }
    } catch (err) {
      console.error(err);
      toastStore.showToastNotification("Error", "Something went wrong");
      isUpdating.value = false;
      isGlobalLoading.value = false;
      return;
    }
  }

  for (let quote of props.applicationData.quotes) {
    if (quote.uid === selectedQuote.value || quote.uid === activeQuote.value) {
      localFinanceDetails.amountFinanced = quote.quoteTerms.amountFinanced;
      localFinanceDetails.dueAtSigning = quote.quoteTerms.dueAtSigning;
      localFinanceDetails.numberOfPayments = quote.quoteTerms.numberOfPayments;
      localFinanceDetails.paymentAmount = quote.quoteTerms.paymentAmount;
      if (selectedDownPaymentType.value === 'agency-comfirm'){
        localFinanceDetails.pendingApproval = true;
      }
      else{localFinanceDetails.quoteAccepted = true; }
      
    }
  }
  //emit("update-finance", localFinanceDetails);
  // Force reload of page
  location.reload();
};

const handleChangeQuote = () => {
  selectedQuote.value = "";
  activeQuote.value = null;
  quoteSend.value = false;
  signatureRequest.value = false;
  fileRequired.value = false;
  selectedDownPaymentType.value = "";
  selectedFile.value = null;
};


const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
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

const handleFileDrop = async (event) => {
  event.preventDefault();
  processSelectedFile(event.dataTransfer.files[0]);
};
// Open modal change provider
const handleGetNewQuotes = async () => {
  showChangeProviderModal.value = true;
};
// Map insured
const mapInsured = (insured) => ({
  name: insured.name,
  address: {
    address1: insured.address.address1,    
    city: insured.address.city,          
    state: insured.address.state,
    zip: insured.address.zip,
  },
  contact: {
    name: insured.contact.name,
    email: insured.contact.email, 
    phone: insured.contact.phone,   
  },
});
// Map policies
const mapPolicies = (policies) =>
  policies.map((p) => ({
    auditablePolicy: p.auditablePolicy ?? false,
    carrierSameAsApplication: false,
    carrierUid: p.carrierUid ?? null,
    custom_guid: p.customGuid ?? null,
    daysToCancel: p.daysToCancel,
    directAppointment: false,
    effective_date: p.effectiveDate.split("T")[0],
    expiration_date: p.expirationDate?.split("T")[0] ?? null,
    fees: {
      policyFee: p.fees.find(fee => fee.feeTypeName === 'Policy Fee')?.feeAmount ?? 0,
      taxStampFee: p.fees.find(fee => fee.feeTypeName === 'Tax or Stamp Fee')?.feeAmount ?? 0,
      brokerFee: p.fees.find(fee => fee.feeTypeName === 'Broker Fee')?.feeAmount ?? 0,
    },
    hasFilings: p.hasFilings ?? false,
    hasShortRateTerms: p.hasShortRateTerms ?? false,
    intermediaryUid: p.intermediaryUid ?? null,
    isCancellation: false,
		isEndorsement: false,
    lob_uid: p.lobUid ?? "",
    minimumEarnedPercent: p.minimumEarnedPercent ?? 0,
    policyNumber: p.policyNumber ?? null,
    policy_term: p.policyTerm ?? null,
    policyTermUnit: p.policyTermUnit ?? null,
    premium: p.premium,
    uid: p.policyUid ?? null    
}));
// Map payload
const mapApplicationDetailsToPhoenixRequest = (app) => {
  // Payload
  return {
    uid: props.applicationData.uid,
    brokerSignatureEmail: props.applicationData.brokerEmail ?? null,
    agencyUid: props.applicationData.agencyUid,
    type: props.applicationData.type,
    insured: mapInsured(props.applicationData.insured),
    policies: mapPolicies(props.applicationData.policies),
    confirmation_date: new Date().toISOString(),
    insuredSignatureEmail: props.applicationData.insuredSignatureEmail    
  };
};
// Save New Provider Quotes
const saveNewProviderQuotes = async () => {
  console.log("Hello this is saveNewProvderQuotes");

  if (!policy.value.intermediary) {
    toastStore.showToastNotification("Error", "Please select an intermediary.", "error");
    return;
  }

  try {
    updateLoading.value = true;

    const app = applicationStore.applicationDetails;
    const payload = mapApplicationDetailsToPhoenixRequest(app);
    console.log("payload: ", payload)
    /*const response = await applicationStore.requoteApplicationforProvider(payload, policy.value.intermediary.uid);
    if (response.status === 200) {
      toastStore.showToastNotification("Success", "Provider changed successfully!");
      //await reloadData();
    } else {
      throw new Error("Failed to change provider");
    }*/
  } catch (error) {
    toastStore.showToastNotification("Error", error.message || "Failed to change provider", "error");
  } finally {
    updateLoading.value = false;
  }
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
      <div v-if="signatureRequest" class="p-3">
        <p>
          Thank you for choosing the paperless premium finance option. The
          fastest and most convenient way to finance your policies.
        </p>
        <SignaturesForm class="my-4" ref="signaturesFormRef" />
        <div class="d-flex flew-row align-items-center gap-2 mb-1">
          <p>
          Select Down Payment Option:
          </p>
        </div>
        <div class="d-flex flew-row align-items-center gap-2 mb-1">
            <Field type="radio" name="down-payment-option" value="agency-comfirm"
            v-model="selectedDownPaymentType" class="form-check-input"/>
          <p class="mb-0">Down Payment has been collected</p>
        </div>
        <div class="d-flex flew-row align-items-center gap-2 mb-4">
            <Field type="radio" name="down-payment-option" value="pavo-provide"
            v-model="selectedDownPaymentType" class="form-check-input"/>
          <p class="mb-0">PAVO to provide payment link</p>
        </div>
        <p>
          By proceeding, I certify that I have reviewed all information provided
          in this finance agreement, and confirm that it is complete, accurate,
          and up to date. I acknowledge that I am solely responsible for the
          accuracy of the information submitted, and I agree to the
          <a style="font-weight: 800; text-decoration: none;" href="https://www.pavoinsure.com/terms">Terms of Service</a> of Pavo Insurance Solutions
        </p>
        <button @click="handleChangeQuote()" type="button" class="btn btn-secondary me-5">
          Cancel
        </button>
        <button 
          @click="handleSignQuote()" 
          type="button" 
          class="btn btn-primary ms-5" 
            :disabled="!selectedDownPaymentType">
          Sign Now
        </button>
      </div>

      <!-- Display Select Quote options -->
      <div v-else-if="
        applicationData &&
        applicationData.quotes.length > 0 &&
        filteredQuotes.length > 0 &&
        signatureRequest == false
      ">
        <div class="row justify-content-center">
          <div v-for="quote in filteredQuotes" :key="quote.uid" class="col-lg-4">
            <div :class="'card my-2 boxShadow text-center position-relative ' + (activeQuote ? 'card-height' : '')">
              <div v-if="isSending(quote.uid)"
                class="card disabled-overlay d-grid align-items-center justify-content-center">
                <div class="text-center">
                  <div class="spinner-grow text-success mt-3" role="status">
                    <span class="visually-hidden"></span>
                  </div>
                </div>
              </div>
              <div class="card-body">
                <!-- The main information about quotes is here -->
                <div :class="{ 'disabled-card': activeQuote !== quote.uid && activeQuote }"
                  v-if="activeQuote !== quote.uid">
                  <h5 class="card-title" style="height: 75px">
                    <img :src="getImageUrl(quote.providerShortName)" alt="Provider Image"
                      :style="imageStyle(quote.providerShortName, '75px')" />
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
                    <li>
                      APR :
                      {{ quote.quoteTerms.effectiveApr.toFixed(2) }} %
                    </li>
                  </ul>
                  <ul class="list-inline p-0 my-0 mb-2">
                    <li class="list-inline-item">
                      <button @click="handleSelectQuote(quote.uid)" type="button" class="btn btn-primary"
                        :id="'selectQuoteButton_' + quote.uid">
                        Sign in PAVO
                      </button>
                    </li>
                    <li class="list-inline-item mt-2">
                      <button type="button" class="btn btn-primary" @click="setActiveQuote(quote.uid)">Upload
                        Signed</button>
                    </li>
                  </ul>
                  <button @click="handleDownloadQuote(quote.pfa)" type="button" class="btn btn-link"
                    :id="'DownloadQuoteButton_' + quote.uid">
                    View PFA Quote
                  </button>
                </div>

                <!-- To upload signed pfa document -->
                <div v-if="activeQuote === quote.uid">
                  <h5 class="card-title" style="height: 45px">
                    <img :src="getImageUrl(quote.providerShortName)" alt="Provider Image"
                      :style="imageStyle(quote.providerShortName, '45px')" />
                  </h5>
                  <ul class="list-unstyled mt-3">
                    <li :class="fileRequired? 'mb-2' : 'mb-4'">
                      <div class="upload-signed-pfa d-flex flex-column align-items-center py-3 px-2" 
                        @dragover.prevent
                        @drop.prevent="handleFileDrop">
                        <input type="file" ref="fileInput" @change="onFileUpload" class="d-none" />
                        <button @click="() => $refs.fileInput[0].click()" class="btn btn-sm btn-secondary">
                          Drag Signed PFA or Select file from device
                        </button>
                        <div v-if="selectedFileName" class="mt-2 text-center text-success file-name-truncate">
                          {{ selectedFileName }}
                        </div>
                      </div>
                      <h6 class="text-danger text-start" v-if="fileRequired">*File is required</h6>
                    </li>
                    <li>
                      <div class="text-start">
                        Select Down Payment Option:
                        <label>
                          <Field type="radio" name="down-payment-option" value="agency-comfirm"
                            v-model="selectedDownPaymentType" class="form-check-input" />
                          Agency confirms down payment was collected
                        </label>
                        <label>
                          <Field type="radio" name="down-payment-option" value="pavo-provide"
                            v-model="selectedDownPaymentType" class="form-check-input" />
                          PAVO to provide payment link
                        </label>
                      </div>
                    </li>
                  </ul>
                  <ul class="list-inline p-0 my-0 mb-2">
                    <li class="list-inline-item">
                      <button type="button" class="btn btn-secondary" @click="handleChangeQuote">
                        Cancel
                      </button>
                    </li>
                    <li class="list-inline-item mt-2">
                      <button
                        :disabled="!selectedDownPaymentType || !selectedFile || isUpdating"
                        type="button"
                        class="btn btn-primary"
                        @click="handleSignQuote()"
                      >
                        <span v-if="isUpdating">
                          <i class="fas fa-spinner fa-spin"></i> Updating...
                        </span>
                        <span v-else>
                          Update
                        </span>
                      </button>
                    </li>
                  </ul>
                </div>

              </div>
            </div>
          </div>
        </div>
        <div class="row justify-content-center">
          <div class="col-lg-4 text-center mt-3">
            <Form @submit="handleSendQuotes" :validation-schema="validationSchema"
              v-if="isEmailQuotesSelected() && !isQuoteAccepted()" class="d-flex flex-column">
              <div class="d-flex flex-grow-1">
                <div class="form-floating flex-grow-1">
                  <Field :value="applicationData.insuredSignatureEmail" name="EmailQuotesEmail" id="EmailQuotesEmail"
                    class="form-control" placeholder="Email for Quotes" />
                  <label for="EmailQuotesEmail">Email for Quotes</label>
                </div>
                <button type="submit" class="btn btn-info ms-2">Send</button>
              </div>
              <ErrorMessage class="text-danger" name="EmailQuotesEmail" />
            </Form>
            <ul class="list-inline p-0 m-0">
              <li class="list-inline-item">
                <button @click="handleGetNewQuotes()" type="button" class="btn btn-info"
                  v-if="!isQuoteAccepted()">
                  Get New Quotes
                </button>
              </li>
              <li class="list-inline-item">
                <button @click="handleEmailQuotes()" type="button" class="btn btn-info"
                  v-if="!isQuoteAccepted() && !isEmailQuotesSelected()">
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

  <div v-if="isGlobalLoading" class="overlay-spinner">
    <div class="spinner-border spinner-color" role="status"></div>
    <p class="mt-3 spinner-text-color fs-4">Please wait, processing your request...</p>
  </div>

  <!-- Modal Change Provider -->
  <div v-if="showChangeProviderModal && !isQuoteAccepted()">
    <div
      class="modal fade"
      :class="{ show: showChangeProviderModal }"
      style="display: block"
      tabindex="-1"
      role="dialog"
    >
      <div class="modal-dialog" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Change Provider</h5>
            <button
              type="button"
              class="btn-close"
              @click="showChangeProviderModal = false"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <div class="row align-items-center">
              <div class="col-auto">
                <label class="col-form-label">Provider: </label>
              </div>
              <div class="col">
                <select class="form-select" v-model="policy.intermediary">
                  <option disabled :value="null">Select provider</option>           
                  <option :value="{ name: 'Capital and others', uid: 'capital_and_others' }">Capital and others</option>
                  <option :value="{ name: 'FIRST Insurance', uid: 'first_insurance' }">FIRST Insurance</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="showChangeProviderModal = false"
            >
              Cancel
            </button>
            <button type="button" class="btn btn-primary" @click="saveNewProviderQuotes()">
              Save
            </button>
          </div>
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

.upload-signed-pfa {
  border: 1px dashed black;
}

.disabled-card {
  opacity: 0.5;
  pointer-events: none;
}

.custom-checkbox {
  accent-color: var(--main-color);
}

.text-success {
  font-weight: 500;
  font-size: 0.9rem;
}

.file-name-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.spinner-color {
  width: 4rem;
  height: 4rem;
  border-width: 0.5rem solid #ccc;
  border-top-color: #006269 !important;
  border-right-color: #006269 !important;
  border-bottom-color: #006269 !important;
  border-left-color: transparent !important;
  border-radius: 50%;
  z-index: 100000;
}

.spinner-text-color {
  color: #006269;
  font-weight: 550;
  font-size: 1.2rem;
  margin-top: 1rem;
  z-index: 100000;
}

.overlay-spinner {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99999;
  flex-direction: column;
}

@media (max-width: 1200px) {
  .card-height {
    height: 350px !important;
  }
}
</style>
