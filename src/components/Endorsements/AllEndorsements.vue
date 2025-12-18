<script setup>
import { useApplicationStore } from "@/stores/applicationStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { useToastStore } from "@/stores/toastStore";
import { useFileUploadStore } from "@/stores/fileUploadStore";
import { formatCurrency } from "@/utils/format";
import { computed, onMounted, ref, nextTick } from "vue";
import { useRoute } from "vue-router";
import { Field } from "vee-validate";
import { findLOB } from "@/utils/arraySortFind";
import SignaturesForm from "@/components/Signatures/SignaturesForm.vue";
import signed_pfa from "@/assets/img/signed_pfa.png";
import axios from "axios";
const applicationStore = useApplicationStore();
const lobStore = useLineOfBusinessStore();
const fileUpload = useFileUploadStore();
const toastStore = useToastStore();
const route = useRoute();
import { useAuthStore } from "@/stores/authStore";

const signatureRequest = ref(false);
const quoteSend = ref(false);
const selectedQuote = ref("");
const activeQuote = ref(null);
const selectedDownPaymentType = ref({});
const fileRequired = ref(false);
const selectedFile = ref(null);
const showDeleteEndorsements = ref(false);
const endorsementToDelete = ref(null);

const selectedFileName = computed(() => selectedFile.value?.name || "");

const signaturesFormRefs = ref({});

const setSignatureFormRef = (uid) => {
  return (el) => {
    if (el) {
      signaturesFormRefs.value[uid] = el;
    } else {
      delete signaturesFormRefs.value[uid];
    }
  };
};

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// show endorsements component
const showEndorsements = computed(() =>
  ["latePayment", "intentToCancel", "activated"].includes(
    applicationData.value.status
  )
    ? true
    : false
);

// Get policy endorsements
const applicationEndorsements = computed(() => {
  let endorsements_list = [];
  applicationData.value.endorsements.forEach((endorsement) => {
    endorsements_list.push(endorsement);
  });
  
  return endorsements_list;
});

onMounted(() => {
  lobStore.fetchLobs();
});

const isSending = (quoteUid) => {
  if (quoteSend.value) {
    return true;
  }
  return false;
};

const handleSelectQuote = async (quoteUid) => {
  selectedDownPaymentType.value[quoteUid] = '';
  selectedQuote.value = quoteUid;
  signatureRequest.value = true;
  await nextTick();
};

const setActiveQuote = (quoteUid) => {
  activeQuote.value = quoteUid;
  selectedDownPaymentType.value[quoteUid] = '';
};


const processSelectedFile = (file) => {
  if (file) {    
    selectedFile.value = file;    
  }
}
const onFileUpload = async (event) => {
  processSelectedFile(event.target.files[0]);  
};

const cancelChangeQuoteSign = (quoteUid) => {
  selectedQuote.value = null;
  quoteSend.value = false;
  signatureRequest.value = false;
  fileRequired.value = false;
  delete selectedDownPaymentType.value[quoteUid];
  selectedFile.value = null;
};

const cancelChangeQuoteUpload = (quoteUid) => {
  activeQuote.value = null;
  quoteSend.value = false;
  fileRequired.value = false;
  delete selectedDownPaymentType.value[quoteUid];
  selectedFile.value = null;
};

const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
};

const handleFileDrop = (event) => {
  event.preventDefault();
  const droppedFiles = event.dataTransfer.files;
  if (droppedFiles && droppedFiles.length > 0) {
    processSelectedFile(droppedFiles[0]);
  }
};


const downloadEndorsementPFA = async (_unused, endorsementUid) => {
  const applicationUid = route.params.uid;
  if (!applicationUid) {
    toastStore.showToastNotification("Error", "Application ID is missing from route. Please try again later.");
    return;
  }
  if (!endorsementUid) {
    toastStore.showToastNotification("Error", "Endorsement ID is missing. Please try again later.");
    return;
  }
  try {
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;
    const response = await axios.get(
      `${import.meta.env.VITE_PAVO_API_URL}/api/v1/endorsements/applications/${applicationUid}/endorsements/${endorsementUid}/pfa`,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        responseType: 'blob'
      }
    );

    const blob = new Blob([response.data], { type: response.headers['content-type'] });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    // Optional: set filename from response headers or default
    const contentDisposition = response.headers['content-disposition'];
    let fileName = 'endorsement_pfa.pdf';
    if (contentDisposition) {
      const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
      if (fileNameMatch && fileNameMatch.length > 1) {
        fileName = fileNameMatch[1];
      }
    }
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    toastStore.showToastNotification("Error", "Unable to download PFA");
  }
};

const handleSignQuote = async (endorsementUid) => {
  const signaturesFormComponent = signaturesFormRefs.value[endorsementUid];
  quoteSend.value = true;
  
  // check Required signature
  if (!activeQuote.value) {
    if (!signaturesFormComponent) {
      return;
    }
    
    if (!(await signaturesFormComponent.signatureCheck())) {
      return;
    }

    // Go back to prev view
    signatureRequest.value = false;

    if (signaturesFormComponent.selectedSignatureOption !== "signatureExists") {
      // Check and Get Signature File
      const signatureFile = await signaturesFormComponent.getSignatureFile();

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

    if (selectedDownPaymentType.value[selectedQuote.value] === 'agency-comfirm') {
      await applicationStore.acceptQuote(applicationData.value.uid, selectedQuote.value, "quoteAccepted", false , true);
    }
    else {
      await applicationStore.acceptQuote(applicationData.value.uid, selectedQuote.value, "quoteAccepted", false, false);
    }

  }
  else {

    const newFileName = 'FinanceAgreement_' + activeQuote.value + "_signed" + selectedFile.value.name.slice(selectedFile.value.name.lastIndexOf('.'));
    const renamedFile = new File([selectedFile.value], newFileName, { type: selectedFile.value.type });

    const signedPfaName = await fileUpload.uploadFile(renamedFile);
    
    if (signedPfaName === null) {
        toastStore.showToastNotification(
          "File Upload Error",
          "We are having issues with uploading your Financing Agreement.  Please reload and try again, if issues continue, contact us at hello@pavoinsure.com"
        );
        return;
    }
    
    if (selectedDownPaymentType.value[activeQuote.value] === 'agency-comfirm') {
      await applicationStore.acceptQuote(applicationData.value.uid, activeQuote.value, "pendingApproval", true, true);
    }
    else {
       await applicationStore.acceptQuote(applicationData.value.uid, activeQuote.value, "quoteAccepted", true, false);
    }
  }

  for (let quote of applicationData.value.quotes) {
    if (quote.uid === selectedQuote.value || quote.uid === activeQuote.value) {
      localFinanceDetails.amountFinanced = quote.quoteTerms.amountFinanced;
      localFinanceDetails.dueAtSigning = quote.quoteTerms.dueAtSigning;
      localFinanceDetails.numberOfPayments = quote.quoteTerms.numberOfPayments;
      localFinanceDetails.paymentAmount = quote.quoteTerms.paymentAmount;
      if (selectedDownPaymentType.value[quote.uid] === 'agency-comfirm'){
        localFinanceDetails.pendingApproval = true;
      }
      else{localFinanceDetails.quoteAccepted = true; }
      
    }
  }

  // reload the page
  window.location.reload();
};
// Show Deletion Endorsement Modal
const deleteEndorsement = (endorsement) => { 
  endorsementToDelete.value = endorsement;
  showDeleteEndorsements.value = true;
};
// Function for confirming the deletion of Endorsement
const confirmDeleteEndorsement = async () => {
  const uid = endorsementToDelete.value?.uid;

  if (!uid) {    
    return;
  }
  
  showDeleteEndorsements.value = false;
  endorsementToDelete.value = null; 

  try {
    await applicationStore.deleteEndorsement(uid)
    applicationData.value.endorsements = applicationData.value.endorsements.filter(
      e => e.uid !== uid
    );    
  } catch (err) {
    console.error("Error deleting endorsement:", err)
  }
};
// Execute validations for the Delete button
const canDeleteEndorsement = (endorsement) => {
  const quotes = Array.isArray(endorsement.quotes) ? endorsement.quotes : [];
  
  if (quotes.length === 0) {
    return true;
  }

  const relatedQuote = quotes.find(q => q?.endorsementUid === endorsement.uid);
  
  if (!relatedQuote) {
    return true;
  }

  if (relatedQuote.status !== 'accepted' && relatedQuote.status !== 'activated') {
    return true;
  }

  return false;
};

</script>

<template>  
  <div>
    <div class="card-body my-2 flex-fill">
      <div
        v-if="applicationData"
      >
        <div class="d-flex justify-content-end" v-if="applicationData && showEndorsements">
          <router-link
            :to="{ name: 'endorsementcreate', uid: applicationData.uid }"
            class="router-link"            
          >
            <button class="btn btn-info me-4 btn-create-endorsement">Create Endorsement</button>
          </router-link>
        </div>
        <div class="clearfix"></div>
        <div>      
          <!-- show No endorsements -->
          <div v-if="applicationEndorsements.length == 0">
            No endorsements has been created yet.
          </div>

          <div 
            class="row" 
            v-for="endorsement in applicationEndorsements" 
            :key="endorsement.uid"
          >
            <!-- Policy Info -->
            <div class="col-12 col-lg-8 d-flex">
              <div class="card my-2 flex-fill">
                <div class="card-body">

                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="card-title subTitle mb-0">Endorsement Policies</h5>

                    <div class="d-flex align-items-center gap-2">
                      <div
                        v-if="endorsement.quotes?.[0] && endorsement.quotes[0].status !== 'accepted' && endorsement.quotes[0].status !== 'activated'">
                        <router-link
                          v-if="endorsement.uid && applicationData.uid"
                          :to="{
                            name: 'endorsementedit',
                            params: { endorsement_Uid: endorsement.uid, application_Uid: applicationData.uid }
                          }"
                          class="d-inline-flex btn-edit-link"
                        >
                          <span class="btn-edit-endorsement">Edit Endorsement</span>
                        </router-link>
                      </div>  

                      <a v-if="canDeleteEndorsement(endorsement)"
                        href="#" 
                        class="btn-delete-endorsement d-inline-flex align-items-center gap-1"
                        @click.prevent="deleteEndorsement(endorsement)" 
                      >
                        <img src="../../assets/img/trash.png" alt="Delete" style="width: 15px; height: 15px; object-fit:contain;" />
                        <span class="text-info">Delete</span>
                      </a>
                    </div>                    
                  </div>

                  <div class="table-container">
                    <table class="table">
                      <thead>
                        <tr>
                          <th scope="col">Effective Date</th>
                          <th scope="col">Coverage</th>
                          <th scope="col">Premium</th>
                          <th scope="col">Taxes/Fees</th>
                        </tr>
                      </thead>

                      <tbody>
                        <tr
                          v-for="policy in endorsement.policies"
                        >
                          <td>{{ new Date(policy.effectiveDate).toLocaleDateString("en-US", { timeZone: "UTC" }) }}</td>
                          <td>{{ findLOB( lineOfBusiness, policy.lobUid) }}</td>
                          <td>{{ formatCurrency(policy.premium) }}</td>
                          <td>{{ formatCurrency(policy.fees.brokerFee.amount + policy.fees.policyFee.amount + policy.fees.taxStampFee.amount) }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>  
                </div>
              </div>
            </div>

            <!-- Quote -->
            <!-- Display Signatures -->
            <div v-if="endorsement.quotes[0] && endorsement.quotes[0].status === 'accepted'" class="col-lg-4 col-sm-12">
              <div :class="'card my-2 text-center position-relative card-height'">
                <div class="card-body">
                  <h5 class="mb-3 mt-4">You are all set!</h5>
                  <p class="mb-3">
                    Down Payment has been received and this endorsement is pending approval.
                  </p>
                </div>                  
              </div>
            </div>

            <div v-else-if="endorsement.quotes[0] && endorsement.quotes[0].status === 'pendingApproval'" class="col-lg-4 col-sm-12">
              <div :class="'card my-2 text-center position-relative card-height'">
                <h5 class="mb-3 mt-4">You are all set!</h5>
                <p class="mb-3">
                  Down payment was made and we are waiting for activation. 
                </p>
              </div>
            </div>

            <div v-else-if="endorsement.quotes[0] && endorsement.quotes[0].status === 'activated'" class="col-lg-4 col-sm-12">
              <div :class="'card my-2 text-center position-relative card-height'">
                <h5 class="mb-3 mt-4">You are all set!</h5>
                <p class="mb-3">
                  This endorsement has been activated. 
                </p>
                <button
                    @click.prevent="downloadEndorsementPFA(applicationData.value?.uid, endorsement?.uid)"
                    class="btn btn-link text-center"
                    style="border: none; background: none; padding: 0; cursor: pointer;"
                  >
                  <img class="img-fluid" style="height: 35px;" :src="signed_pfa" alt="signed PFA" />
                  <p class="text-center btn-link">Signed PFA</p>
                </button>
              </div>
            </div>
          
            <!-- Quote Info Card -->
            <div v-else-if="endorsement.quotes[0]" class="col-lg-4">
              <div :class="'card my-2 text-center position-relative card-height'">
                <div v-if="isSending(endorsement.quotes[0].uid)"
                  class="card disabled-overlay d-grid align-items-center justify-content-center">
                  <div class="text-center">
                    <div class="spinner-grow text-success mt-3" role="status">
                      <span class="visually-hidden"></span>
                    </div>
                  </div>
                </div>
                <div class="card-body">
                  <h5 class="card-title subTitle">Endorsement Quote</h5>
                  <!-- The main information about quotes is here -->
                  <div v-if="activeQuote !== endorsement.quotes[0].uid && selectedQuote !== endorsement.quotes[0].uid">
                    <ul class="list-unstyled mt-3">
                      <li>
                        Down Payment :
                        {{ formatCurrency(endorsement.quotes[0].quoteTerms.dueAtSigning) }}
                      </li>
                      <li>
                        Number of Payments :
                        {{ endorsement.quotes[0].quoteTerms.numberOfPayments }}
                      </li>
                      <li>
                        Monthly installments :
                        {{ formatCurrency(endorsement.quotes[0].quoteTerms.paymentAmount) }}
                      </li>
                      <li>
                        APR :
                        {{ endorsement.quotes[0].quoteTerms.effectiveApr.toFixed(2) }} %
                      </li>
                    </ul>
                    <ul class="list-inline p-0 my-0 mb-2">
                      <li  v-if="endorsement.quotes[0].providerShortName !== 'FIRSTLink'"
                          class="list-inline-item">
                        <button @click="handleSelectQuote(endorsement.quotes[0].uid)" type="button" class="btn btn-primary"
                          :id="'selectQuoteButton_' + endorsement.quotes[0].uid">
                          Sign in PAVO
                        </button>
                      </li>
                    <li class="list-inline-item mt-2">
                          <button type="button" class="btn btn-primary" @click="setActiveQuote(endorsement.quotes[0].uid)">Upload
                            Signed</button>
                    </li>
                    </ul>
                    <button @click="handleDownloadQuote(endorsement.quotes[0].pfa)" type="button" class="btn btn-link"
                      :id="'DownloadQuoteButton_' + endorsement.quotes[0].uid">
                      View PFA Quote
                    </button>
                  </div>


                  <div v-if=" selectedQuote === endorsement.quotes[0].uid && signatureRequest">
                    <div>
                      <SignaturesForm
                        :ref="setSignatureFormRef(endorsement.quotes[0].uid)"
                        :small="true"
                      />  
                      <div class="ms-4">
                        <div class="d-flex flex-row align-items-center gap-2 mb-2">
                          <p>
                            Select Down Payment Option:
                          </p>
                        </div>
                        <div class="d-flex flex-row align-items-center gap-2 mb-1">
                          <Field type="radio" :name="`down-payment-option-${endorsement.quotes[0].uid}`" value="agency-comfirm"
                            v-model="selectedDownPaymentType[endorsement.quotes[0].uid]" class="form-check-input"/>
                          <p class="mb-0">Down Payment has been collected</p>
                        </div>
                        <div class="d-flex flex-row align-items-center gap-2 mb-4">
                          <Field type="radio" :name="`down-payment-option-${endorsement.quotes[0].uid}`" value="pavo-provide"
                            v-model="selectedDownPaymentType[endorsement.quotes[0].uid]" class="form-check-input"/>
                          <p class="mb-0">PAVO to provide payment link</p>
                        </div>
                      </div>
                      <p>
                        By clicking " Sign Now " you are submiting this Finance Agreement to
                        us for processing and acceptance.
                      </p>
                      <ul class="list-inline p-0 my-0 mb-2">
                        <li class="list-inline-item">
                          <button @click="cancelChangeQuoteSign(endorsement.quotes[0].uid)" type="button" class="btn btn-secondary me-5">
                            Cancel
                          </button>
                          <button @click="handleSignQuote(endorsement.quotes[0].uid)" type="button" class="btn btn-primary ms-5" :disabled="!selectedDownPaymentType[endorsement.quotes[0].uid]">
                            Sign Now
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                                <!-- To upload signed pfa document -->
                  <div v-if="activeQuote === endorsement.quotes[0].uid">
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
                            <Field type="radio" :name="`down-payment-option-${endorsement.quotes[0].uid}`" value="agency-comfirm"
                              v-model="selectedDownPaymentType[endorsement.quotes[0].uid]" class="form-check-input" />
                            Agency confirms down payment was collected
                          </label>
                          <label v-if="endorsement.quotes[0].providerShortName !== 'FIRSTLink'">
                            <Field type="radio" :name="`down-payment-option-${endorsement.quotes[0].uid}`" value="pavo-provide"
                              v-model="selectedDownPaymentType[endorsement.quotes[0].uid]" class="form-check-input" />
                            PAVO to provide payment link
                          </label>
                        </div>
                      </li>
                    </ul>
                    <ul class="list-inline p-0 my-0 mb-2">
                      <li class="list-inline-item">
                        <button type="button" class="btn btn-secondary" @click="cancelChangeQuoteUpload(endorsement.quotes[0].uid)">
                          Cancel
                        </button>
                      </li>
                      <li class="list-inline-item mt-2">
                        <button :disabled="!selectedDownPaymentType[endorsement.quotes[0].uid] || !selectedFile" type="button" class="btn btn-primary" @click="handleSignQuote(endorsement.quotes[0].uid) ">
                          Update
                        </button>
                      </li>
                    </ul>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>  
  </div>
  
  <!-- Modal Delete Endorsement -->
  <div v-if="showDeleteEndorsements">
    <div
      class="modal fade"
      :class="{ show: showDeleteEndorsements }"
      style="display: block"
      tabindex="-1"
      role="dialog"
    >
      <div class="modal-dialog" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Are you sure?</h5>
            <button
              type="button"
              class="btn-close"
              @click="showDeleteEndorsements = false"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <p>
              Do you want to delete this endorsement?
            </p>
            <div class="full-width-hr"></div>            
            <div v-for="policy in endorsementToDelete?.policies" :key="policy.lobUid">
              <br>              
              <strong>Date:</strong>{{ new Date(policy.effectiveDate).toLocaleDateString("en-US", { timeZone: "UTC" }) }}<br>
              <strong>Coverage:</strong> {{ findLOB(lineOfBusiness, policy.lobUid) }} <br>
              <strong>Premium:</strong> {{ formatCurrency(policy.premium) }}<br>
              <strong>Taxes/Fees:</strong> {{ formatCurrency(policy.fees.brokerFee.amount + policy.fees.policyFee.amount + policy.fees.taxStampFee.amount) }}
            </div>                      
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-info"
              @click="showDeleteEndorsements = false"
            >
              Close
            </button>
            <button type="button" class="btn btn-primary" @click="confirmDeleteEndorsement">
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

.file-name-truncate {
  max-width: 100%; 
  display: inline-block;  
  white-space: nowrap;    
  overflow: hidden;        
  text-overflow: ellipsis; 
}

.btn-create-endorsement {
  position: relative; 
  top: -17px;
}

.router-link {
  margin-right: -20px; 
  margin-bottom: -10px;
}

.btn-edit-endorsement {
  background-color: rgb(238, 227, 142);
  color: rgb(0, 0, 0);
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  border-color: black;
  cursor: pointer; 
  display: inline-flex;
  align-items: center;
  text-decoration: none;
}

.btn-delete-endorsement {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  color: #0d6efd !important;
  text-decoration: none !important;
  padding: 2px 6px;
  border-radius: 4px;
  border: none;
  background: transparent;
}

.btn-edit-link {
  text-decoration: none;
}

.full-width-hr {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #ccc;
}

.table-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.file-name-truncate {
  max-width: 100%; 
  display: inline-block;  
  white-space: nowrap;    
  overflow: hidden;        
  text-overflow: ellipsis; 
}

@media (max-width: 576px) {
  .card-body {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .card {
    margin-left: 0;
    margin-right: 0;
  }

  .btn-create-endorsement {
    margin-right: 0.5rem !important;
  }
}

</style>