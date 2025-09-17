<script setup>
import ApplicationPaymentsHistory from "@/components/Applications/ApplicationPaymentsHistory.vue";
import ApplicationPaymentsHistory from "@/components/Applications/ApplicationPaymentsHistory.vue";
import ApplicationQuotes from "@/components/Applications/ApplicationQuotes.vue";
import ApplicationFiles from "@/components/Applications/ApplicationFiles.vue";
import ApplicationNotes from "@/components/Applications/ApplicationNotes.vue";
import HorizontalStepper from "@/components/HorizontalStepper.vue";
import PaymentAmountDue from "@/components/InsuredDashboard/PaymentAmountDue.vue"
import PaymentDetail from "@/components/InsuredDashboard/PaymentDetails.vue";
import PaymentSign from "@/components/InsuredDashboard/PaymentSign.vue";
import AllEndorsements from "@/components/Endorsements/AllEndorsements.vue";
import ApplicationDisbursements from "./ApplicationDisbursements.vue";
import ApplicationPolicies from "./ApplicationPolicies.vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { useEmailStore } from "@/stores/emailStore";
import { useInsuredStore } from "@/stores/insuredStore";

import { useAuthStore } from "@/stores/authStore";
import { useLedgerStore } from "../../stores/ledgerStore";

import LOBs from "@/assets/json/lob.json";
import { findLOB } from "@/utils/arraySortFind";
import { formatCurrency } from "@/utils/format";
import { downloadSheet } from "@/utils/sheetMap";
import { getUserIP } from '@/utils/ipUtil';

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from "vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";
import GenericLoader from "../Loaders/GenericLoader.vue";
import GenericLoader from "../Loaders/GenericLoader.vue";

import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import capital from "@/assets/img/capital.png";
import input1 from "@/assets/img/input1.png";
import siuprem from "@/assets/img/siuprem.png";
import firstlink from "@/assets/img/firstlink.png";
import signed_pfa from "@/assets/img/signed_pfa.png";
import { resolve } from "chart.js/helpers";


// Loading Stores
const authStore = useAuthStore();
const applicationStore = useApplicationStore();
const emailStore = useEmailStore();
const insuredStore = useInsuredStore();
const lobStore = useLineOfBusinessStore();
const tabPaneActiveKey = ref(1);
const loadedTabs = ref(new Set());
const loadingTab = ref(null);
const tabContentRef = ref(null);


// load route data
const route = useRoute();

// Get env URL
const envURL = import.meta.env.VITE_PAYMENT_URL;

// Copy Link Text
const copyLinktext = ref("Click to Copy Link");

// Send Email to Insured text
const sendEmailText = ref("Send Email to Insured");
const isSendingEmail = ref(false);
const paymentData = ref(null);
const paidBy = ref(null); 
const paymentHistory = ref(null);

const tabs = [
  { id: 1, name: 'Policies', component: ApplicationPolicies },
  { id: 2, name: 'Endorsements', component: AllEndorsements },
  { id: 3, name: 'Payments', component: ApplicationPaymentsHistory },
  { id: 4, name: 'Disbursements', component: ApplicationDisbursements },
  { id: 5, name: 'Files', component: ApplicationFiles },
  { id: 6, name: 'Notes', component: ApplicationNotes },
];

const isMobile = ref(window.innerWidth < 768);
const checkMobile = () => {
  isMobile.value = window.innerWidth < 768;
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile);
});

const handleTabClick = async (tabId) => {
  if (!loadedTabs.value.has(tabId)) {
    loadingTab.value = tabId;
    await new Promise(resolve => setTimeout(resolve, 0));
    loadedTabs.value.add(tabId);
    loadingTab.value = null;
  }
  tabPaneActiveKey.value = tabId;
};     

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);


const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// policies non endorsements
const policiesNonEndorsement = computed(() => {
  return applicationData.value.policies.filter(
    (policy) => !policy.isEndorsement
  );
});

// Status Text depending on status
const statusText = computed(() => ({
  created: "Select Quote",
  quoteAccepted: "Waiting for Insured",
  pendingApproval: "Pending Approval",
  activated: "Active",
  latePayment: "Late Payment",
  intentToCancel: "Intent to Cancel",
  canceled: "Canceled for NonPayment",
  completed: "Completed",
  flat_cancelled: "Flat Cancelled"
}));

const excludedStatuses = ["quoteAccepted", "created"];

// Warning Text depending on status
const warningText = computed(() => ({
  latePayment:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Payment Overdue! Take action now to avoid cancellation.</span> <br>Contact hello@pavoinsure.com for assistance or connect with the policyholder to resolve the outstanding balance.",
  intentToCancel:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Pending Cancellation! Take action now to avoid cancellation.</span> <br>Contact hello@pavoinsure.com for assistance or connect with the policyholder to resolve the outstanding balance.",
  canceled:
    "<span style='font-weight: 600;'>URGENT NOTICE: Account Cancelled due to Non-Payment!</span> <br>Please contact hello@pavoinsure.com if in need of assistance.",
  completed:
    "<span style='font-weight: 600;'>You are all set. This account has been paid in Full</span> <br>There are no more payment due on this account.",
  flat_cancelled:
    "<span style='font-weight: 600;'>This account has been cancelled</span> <br>Please contact hello@pavoinsure.com if in need of assistance.",
}));

onMounted(async () => {
  loadedTabs.value.add(tabPaneActiveKey.value);
  window.addEventListener('resize', checkMobile);
  loadedTabs.value.add(tabPaneActiveKey.value);
  window.addEventListener('resize', checkMobile);
  lobStore.fetchLobs();
  await insuredStore.getPaymentHistory(route.params.uid);
  paymentHistory.value = insuredStore.getPaymentHistoryData;
  if (route.params.uid === 'app_2n6zLO7Lu50EIj40hG1Bkc7JjM8') {
    paymentHistory.value.push({
      created_at: new Date("11/04/2024"),
      payment_type: "down_payment",
      payment_amount: 11750.59,
      status: "Declined"
    });
  }
  
  if (route.params.uid === 'app_2oFtM95NCkadsS1U70XoPeHMOKm') {
    paymentHistory.value.push({
      created_at: new Date("11/07/2024"),
      payment_type: "down_payment",
      payment_amount: 2777.18,
      status: "Refunded"
    });
  }

  if (route.params.uid === 'app_2v5pU9FWNZJ54Jb5RoCCY8IIjFz') {
    paymentHistory.value.push({
      created_at: new Date("04/02/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
    paymentHistory.value.push({
      created_at: new Date("04/02/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
    paymentHistory.value.push({
      created_at: new Date("04/03/2025"),
      payment_type: "down_payment",
      payment_amount: 525.00,
      status: "Declined"
    });
  }

  if (route.params.uid === 'app_2sj5cE1dWbHRphNXkpAyeHKwNaw') {
    paymentHistory.value.push({
      created_at: new Date("03/12/2025"),
      payment_type: "Monthly Payment",
      payment_amount: 61.85,
      status: "Declined"
    });
    paymentHistory.value.push({
      created_at: new Date("03/19/2025"),
      payment_type: "Monthly Payment",
      payment_amount: 61.85,
      status: "Declined"
    });
  }
  console.log("Payment History:", paymentHistory.value);
  const ip = await getUserIP();
  console.log("User IP:", ip);

  await nextTick();
  if (!isMobile.value) {
    await handleTabClick(1);
  }

  await nextTick();
  if (!isMobile.value) {
    await handleTabClick(1);
  }
});

// Handle Edit Application
const handleEditApplication = (applicationUid) => {
  router.push({
    name: "applicationedit",
    params: { uid: applicationUid },
  });
};

const financeDetails = ref({
  quoteAccepted: false,
  amountFinanced: 0,
  dueAtSigning: 0,
  numberOfPayments: 0,
  paymentAmount: 0,
});

const handleEmailFinanceAgreement = async () => {
  if (isSendingEmail.value) return; // Prevent multiple clicks

  isSendingEmail.value = true;
  sendEmailText.value = "Sending..";
  const emailSent = await emailStore.sendFinanceAgreementEmail(
    route.params.uid
  );

  if (emailSent) {
    sendEmailText.value = "Email Sent!";
    setTimeout(() => {
      sendEmailText.value = "Resend Email to Insured";
    }, 3000);
  } else {
    sendEmailText.value = "Failed to send email! Try again";
  }
  isSendingEmail.value = false; // Re-enable the button
};

const handleCopyToClipboard = () => {
  //const data = envURL + "/insured/dashboard/" + route.params.uid; // Replace this with the actual data you want to copy
  
  const data = applicationData.value.paymentUrl
  navigator.clipboard.writeText(data).then(
    () => {
      copyLinktext.value = "Link Copied Successfully!";
      // Change the value back after 3 seconds
      setTimeout(() => {
        copyLinktext.value = "Click to copy link";
      }, 3000);
    },
    (err) => {
      console.error("Failed to copy: ", err);
    }
  );
};

const handleUpdateFinanceDetails = (updatedDetails) => {
  financeDetails.value = { ...financeDetails.value, ...updatedDetails };
  if (updatedDetails.quoteAccepted || updatedDetails.pendingApproval) {
    showQuotes.value = false;
    if (applicationData.value.status === "created") {
      if (updatedDetails.quoteAccepted) {
        applicationData.value.status = "quoteAccepted";
      } else {
        applicationData.value.status = "pendingApproval";
      }
    }
  }
};

const showQuotes = ref(false);
const showStepper = ref(false);
const showWarning = ref(false);
const openToEdit = ref(false);
const showFiles = ref(false);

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

const downloadExcelSheet = async () => {
  const ledgerStore = useLedgerStore();
  const data = await ledgerStore.fetchLedgerData(applicationData.value.uid);
  // Call downloadSheet with the ledger data
  downloadSheet(data);
};

const showPaymentDetail = ref(false);
const showPaymentSign = ref(false);
const makePayment = ref(false);
const setupAutoPay = ref(false);
const showPaymentAmount = ref(false);
const showMessage = ref(false);


const handleMakePayment = () => {
  showPaymentDetail.value = !showPaymentDetail.value;
  if (setupAutoPay.value){
    setupAutoPay.value = false;
  }
  else{
    makePayment.value = !makePayment.value; 
  }
};

const handleSetupAutoPay = () => {
  showPaymentDetail.value = !showPaymentDetail.value;
  if (makePayment.value) {
    makePayment.value = false;
  }
  else {
    setupAutoPay.value = !setupAutoPay.value;
  }
};

watch(
  applicationData,
  async (newValue) => {
    if (!newValue) return;
    
    paidBy.value = applicationData.value.brokerEmail;
    await insuredStore.getPaymentdata(route.params.uid);
    showPaymentAmount.value = true;

    
    if (
      applicationData?.value?.status !== "quoteAccepted" &&
      applicationData?.value?.status !== "created"
    ) {
      if (
        paymentData.value &&
        paymentData.value.pfa_signed === false &&
        paymentData.value.status !== "quoteAccepted" &&
        paymentData.value.status !== "pendingApproval" &&
        paymentData.value.payment_details.current_amount_due_type != 'down_payment'
      ) {   
        showPaymentSign.value = true;
      }
      paymentData.value = insuredStore.getApplicationPaymentData;
    }

    if (newValue) {
      if (
        !["activated", "latePayment", "intentToCancel", "canceled","completed", "flat_cancelled" ].includes(
          applicationData.value.status
        )
      ) {
        showStepper.value = true;
      }
      if (applicationData.value.status !== "created") {
        showFiles.value = true
      }
      if (
        ["latePayment", "intentToCancel", "canceled", "flat_cancelled"].includes(
          applicationData.value.status
        )
      ) {
        showWarning.value = true;
      }
      if (applicationData.value.status == "completed")
     {
        showMessage.value = true;
      }
      if (applicationData.value.status === "created") {
        showQuotes.value = true;
        openToEdit.value = true;
      } else {
        financeDetails.value.quoteAccepted = true;
        financeDetails.value.amountFinanced =
          applicationData.value.quotes[0].quoteTerms.amountFinanced;
        financeDetails.value.dueAtSigning =
          applicationData.value.quotes[0].quoteTerms.dueAtSigning;
        financeDetails.value.numberOfPayments =
          applicationData.value.quotes[0].quoteTerms.numberOfPayments;
        financeDetails.value.paymentAmount =
          applicationData.value.quotes[0].quoteTerms.paymentAmount;
        financeDetails.value.providerShortName =
          applicationData.value.quotes[0].providerShortName;
      }
    }
  },
  { immediate: true }
);



    const isEditingEmail = ref(false); 
    const editedEmail = ref("");

    const startEditingEmail = () => {
      isEditingEmail.value = true;
      editedEmail.value = applicationData.value.insured.contact.email;
    };

    const saveEmail = async () =>  {
      if (editedEmail.value.trim() !== "") {
        const applicationDataUpdated = applicationData.value;
        applicationDataUpdated.insured.contact.email = editedEmail.value.trim();
        await applicationStore.updateApplicationInsuredInfo(applicationDataUpdated);
      }
      isEditingEmail.value = false;
    };

    const cancelEditingEmail = () => {
      isEditingEmail.value = false; 
      editedEmail.value = applicationData.value.insured.contact.email; 

    };

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isEditingEmail.value) {
        cancelEditingEmail();
      }
    });
  
  const visibleTabs =  computed(() => {
    const status = applicationData.value.status;

    return tabs. filter(tab => {
      if (tab.id === 2) {
        return !['created', 'quoteAccepted', 'pendingApproval'].includes(status);
      }

      if (tab.id === 3) {
        return !['created', 'quoteAccepted'].includes(status);
      }

      if (tab.id === 5) {
        return status !== 'created';
      }
      return true;
    })
  });

  const showTab2 = computed(() =>
    !['created', 'quoteAccepted', 'pendingApproval'].includes(applicationData.value.status)
  );

  const showTab3 = computed(() =>
    !['created', 'quoteAccepted'].includes(applicationData.value.status)
  );

  const showTab5 = computed(() =>
    applicationData.value.status !== 'created'
  );

  watchEffect(() => {
    if (applicationData.value && visibleTabs.value.length) {
      if (!visibleTabs.value.some(t => t.id === tabPaneActiveKey.value)) {
        tabPaneActiveKey.value = newTabs[0]?.id || 1;
      }
    }      
  });

  watch([tabPaneActiveKey, loadingTab], async () => {
    await nextTick();
    
    setTimeout(() => {
      if (tabContentRef.value) {
        const tabBottom = tabContentRef.value.getBoundingClientRect().bottom;
        const viewportBottom = window.innerHeight;
        
        if (tabBottom > viewportBottom) {
          tabContentRef.value.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }
    }, 200); 
  });

  
  const visibleTabs =  computed(() => {
    const status = applicationData.value.status;

    return tabs. filter(tab => {
      if (tab.id === 2) {
        return !['created', 'quoteAccepted', 'pendingApproval'].includes(status);
      }

      if (tab.id === 3) {
        return !['created', 'quoteAccepted'].includes(status);
      }

      if (tab.id === 5) {
        return status !== 'created';
      }
      return true;
    })
  });

  const showTab2 = computed(() =>
    !['created', 'quoteAccepted', 'pendingApproval'].includes(applicationData.value.status)
  );

  const showTab3 = computed(() =>
    !['created', 'quoteAccepted'].includes(applicationData.value.status)
  );

  const showTab5 = computed(() =>
    applicationData.value.status !== 'created'
  );

  watchEffect(() => {
    if (applicationData.value && visibleTabs.value.length) {
      if (!visibleTabs.value.some(t => t.id === tabPaneActiveKey.value)) {
        tabPaneActiveKey.value = newTabs[0]?.id || 1;
      }
    }      
  });

  watch([tabPaneActiveKey, loadingTab], async () => {
    await nextTick();
    
    setTimeout(() => {
      if (tabContentRef.value) {
        const tabBottom = tabContentRef.value.getBoundingClientRect().bottom;
        const viewportBottom = window.innerHeight;
        
        if (tabBottom > viewportBottom) {
          tabContentRef.value.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }
    }, 200); 
  });

</script>

<template>
  <div class="card mt-5 cardPavo boxShadow" v-if="applicationData">
    <h5 class="card-header">
      <div class="float-start me-2">Application Details</div>
      <div v-if="!showStepper">
        <span class="badge rounded-pill status-bg-activated">{{
          statusText["activated"]
        }}</span>
      </div>
      <div v-if="openToEdit" class="float-end xs-text">
        <ul class="list-inline p-0 my-0">
          <li class="list-inline-item">
            <button
              @click="handleEditApplication(applicationData.uid)"
              class="btn btn-link text-white btn-sm"
            >
              <i class="bi bi-pen"></i>
              Edit Application
            </button>
          </li>
        </ul>
      </div>
    </h5>
    <div class="card-body">
      <!-- stepper -->
      <div v-if="showStepper" class="row">
        <HorizontalStepper :status="applicationData.status" />
      </div>

      <!-- warning -->
      <div v-if="showWarning" class="row px-3">
        <div
          class="alert alert-danger col-lg-12 text-center"
          role="alert"
          v-html="warningText[applicationData.status]"
        ></div>
      </div>

      <!-- message -->
      <div v-if="showMessage" class="row px-3">
        <div
          class="alert alert-success col-lg-12 text-center"
          role="alert"
          v-html="warningText[applicationData.status]"
        ></div>
      </div>

      <div class="row">
        <!-- Insured Info -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Insured Info</h5>
              <h6 class="card-subtitle mb-2 text-body-secondary">
                {{ applicationData.insured.name }}
              </h6>
              <p class="card-text">
                {{ applicationData.insured.address.address1 }}<br />
                {{ applicationData.insured.address.city }},
                {{ applicationData.insured.address.state }}
                {{ applicationData.insured.address.zip }}
                <br /><br />
              </p>
              <p>
                <span v-if="!isEditingEmail">
                  {{ applicationData.insured.contact.email }}
                  <i 
                    class="bi bi-pencil text-primary ms-2 hover-effect pointer"
                    @click="startEditingEmail"
                    title="Edit Email"
                  ></i>
                </span>
                <span v-else>
                  <input 
                    type="email" 
                    v-model="editedEmail" 
                    class="form-control d-inline w-auto" 
                    @keyup.enter="saveEmail"
                  />
                  <i 
                    class="bi bi-check text-success ms-2 hover-effect pointer icon-large"
                    @click="saveEmail"
                    title="Save Email"
                  ></i>
                  <i 
                    class="bi bi-x text-danger ms-2 hover-effect pointer icon-large"
                    @click="cancelEditingEmail"
                    title="Cancel"
                  ></i>
                </span>
              </p>
            </div>
          </div>
        </div>

        <!-- Policy Info -->
        <div v-if="showPaymentAmount && insuredStore.getApplicationPaymentData" class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">            
            <PaymentAmountDue :handleMakePayment="handleMakePayment" :handleSetupAutoPay="handleSetupAutoPay" :showPaymentSign="showPaymentSign"/>
          </div>          
        </div>

        <!-- Financing Info -->
        <div :class="['d-flex', showPaymentAmount && insuredStore.getApplicationPaymentData ? 'col-lg-4': 'col-lg-8']">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <div class="row">
                <div class="d-flex">
                  <h5 class="card-title subTitle mb-0">Financing Info</h5>
                  <img
                    v-if="financeDetails.quoteAccepted"
                    class="responsive-image ms-auto"
                    :src="getImageUrl(financeDetails.providerShortName)"
                    alt="Provider Image"
                  />
                </div>

                <div v-if="!financeDetails.quoteAccepted">
                  <p class="card-subtitle mb-2 text-body-secondary mt-3">
                    No quote has been selected yet
                  </p>
                  Signature requests will be send to:
                  <p>
                    <u>Insured</u> : {{ applicationData.insuredSignatureEmail }}
                    <br />
                    <u>Agent</u> :
                    {{ applicationData.brokerEmail }}
                  </p>
                </div>
                <div
                  class="d-flex justify-content-between"
                  v-if="financeDetails.quoteAccepted"
                >
                  <ul class="list-unstyled">
                    <li>
                      Amount financed :
                      {{ formatCurrency(financeDetails.amountFinanced) }}
                    </li>
                    <li>
                      Down Payment :
                      {{ formatCurrency(financeDetails.dueAtSigning) }}
                    </li>
                    <li>
                      Number of Payments :
                      {{ financeDetails.numberOfPayments }}
                    </li>
                    <li>
                      Monthly Payment :
                      {{ formatCurrency(financeDetails.paymentAmount) }}
                    </li>
                  </ul>
                  <a
                    v-if="
                      ['pendingApproval', 'activated', 'latePayment', 'intentToCancel', 'canceled'].includes(
                        applicationData.status
                      )
                    "
                    :href="applicationData.pfa_signed"
                    class="my-3 w-25 text-center"
                  >
                    <img class="img-fluid" style="height: 35px;" :src="signed_pfa" alt="signed PFA" />
                    <p class="text-center btn-link">Signed PFA</p>
                  </a>
                  <a
                    v-if="
                      ['quoteAccepted'].includes(
                        applicationData.status
                      )
                    "
                    :href="applicationData.quotes[0].pfa"
                    target="_blank"
                    class="my-3 w-25 text-center"
                  >
                    <img class="img-fluid" style="height: 35px;" :src="signed_pfa" alt="PFA" />
                    <p class="text-center btn-link">PFA</p>
                  </a>
                </div>

                <h6
                  v-if="financeDetails.quoteAccepted"
                  class="card-subtitle mb-2 text-body-secondary"
                >
                  <small><i>* Does not include endorsements</i></small>
                </h6>
              </div>
            </div>
          </div>
        </div>

        <!-- Public URL link to Payment Application -->
        <div class="row">
          <div
            :class="
              applicationData && applicationData.status !== 'quoteAccepted'
                ? 'next-steps d-flex'
                : 'next-steps d-flex'
            "
            v-if="
              applicationData &&
              ['quoteAccepted', 'pendingApproval', 'activated', 'latePayment', 'intentToCancel', 'canceled'].includes(
                applicationData.status
              ) &&
            applicationData.paymentUrl
            "
          >
            <div class="card my-2 flex-fill">
              <div class="card-body">
                <h6 class="subTitle">
                  {{
                    applicationData &&
                    !excludedStatuses.includes(applicationData.status)
                      ? "Payment Link"
                      : "Next Steps"
                  }}
                </h6>
                <p>
                  Click one of the links below so the insured may complete the
                  {{
                    applicationData &&
                    !excludedStatuses.includes(applicationData.status)
                      ? "payments or set up Autopay."
                      : "finance agreement and down payment."
                  }}
                </p>
                <div class="d-flex justify-content-start">
                  <button
                    type="button"
                    class="btn btn-primary me-2"
                    @click="handleEmailFinanceAgreement"
                  >
                    <i class="bi bi-send-check-fill"></i> {{ sendEmailText }}
                  </button>
                <button
                  type="button"
                  class="btn btn-light"
                  @click="handleCopyToClipboard"

                  >
                    <i class="bi bi-link-45deg"></i> {{ copyLinktext }}
                </button>


                </div>
              </div>
            </div>
          </div>
        </div>

        <PaymentDetail v-if="showPaymentDetail" :makePayment="makePayment" :setupAutoPay="setupAutoPay" :paidBy="paidBy" />
        
        <h5
          class="bg-pavogreen p-5 my-4"
          v-if="applicationData && applicationData?.status === 'quoteAccepted'"
        >
          Your electronic signature has been received. Once the borrower has
          accepted and the down payment has been processed, the finance company
          will fund the loan and the status will be changed to active. If you
          need to edit or alter this quote, please contact hello@pavoinsure.com.
        </h5>
      </div>
    </div>
  </div>

  <!-- Quotes component -->
  <ApplicationQuotes
    v-if="showQuotes && applicationData.quotes"
    :applicationData="applicationData"
    :financeDetails="financeDetails"
    @update-finance="handleUpdateFinanceDetails"
  />

  <div class="card-tabs mt-5 cardPavo boxShadow" v-if="applicationData">
    <div v-if="!isMobile">
      <!-- Nav Tabs -->
      <CNav variant="tabs" role="tablist">
        <CNavItem v-for="tab in visibleTabs" :key="tab.id">
          <CNavLink
            role="button"
            tabindex="0"
            @click="handleTabClick(tab.id)"
            :active="tabPaneActiveKey === tab.id"            
            :class="tabPaneActiveKey === tab.id ? 'tab-active' : 'tab-inactive'"
          >
            {{ tab.name }}
          </CNavLink>
        </CNavItem>
      </CNav>
      
      <!-- Tab Contents -->
      <CTabContent class="mt-3">
        <div ref="tabContentRef" class="min-h-[500px] max-h-[none] overflow-visible">
          <CTabPane :visible="tabPaneActiveKey === 1">
            <div v-if="loadingTab === 1">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationPolicies v-else-if="loadedTabs.has(1)" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane v-show="showTab2" :visible="tabPaneActiveKey === 2">
            <div v-if="loadingTab === 2">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <AllEndorsements v-else-if="loadedTabs.has(2)" />
          </CTabPane>

          <CTabPane v-show="showTab3" :visible="tabPaneActiveKey === 3">
            <div v-if="loadingTab === 3">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationPaymentsHistory v-else-if="loadedTabs.has(3)" :appUid="applicationData.uid" />          
          </CTabPane>

          <CTabPane :visible="tabPaneActiveKey === 4">
            <div v-if="loadingTab === 4">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationDisbursements v-else-if="loadedTabs.has(4)" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane v-show="showTab5" :visible="tabPaneActiveKey === 5">
            <div v-if="loadingTab === 5">
              <GenericLoader loading-text="Getting Data..." />    
            </div>          
            <ApplicationFiles v-if="showFiles" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane :visible="tabPaneActiveKey === 6">
            <div v-if="loadingTab === 6">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationNotes v-else-if="loadedTabs.has(6)" :appUid="applicationData.uid" />
          </CTabPane>
        </div>  
      </CTabContent>
    </div> 
    
    <!-- Accordion on mobile -->
    <div v-else class="accordion mt-3" id="accordionMobileTabs">
      <div class="accordion-item" v-for="tab in visibleTabs" :key="tab.id">
        <h2 class="accordion-header">
          <button
            class="accordion-button collapsed"
            type="button"
            data-bs-toggle="collapse"
            :data-bs-target="'#collapse' + tab.id"
            :aria-expanded="false"
            :aria-controls="'collapse' + tab.id"
            @click="handleTabClick(tab.id)"
          >
            {{ tab.name }}
          </button>
        </h2>
        <div
          :id="'collapse' + tab.id"
          class="accordion-collapse collapse"
          :data-bs-parent="'#accordionMobileTabs'"
        >
          <div 
            class="accordion-body"
            :style="loadingTab === tab.id ? 'min-height: 120px; padding-top: 1rem; padding-bottom: 1rem;' : ''"
          >
            <div v-if="loadingTab === tab.id">
              <GenericLoader loading-text="Getting Data..." />
            </div>            
            <component v-else-if="loadedTabs.has(tab.id)" :is="tab.component" :appUid="applicationData?.uid" />
          </div>
        </div>
      </div>
    </div>      
  </div>
  <div class="card-tabs mt-5 cardPavo boxShadow" v-if="applicationData">
    <div v-if="!isMobile">
      <!-- Nav Tabs -->
      <CNav variant="tabs" role="tablist">
        <CNavItem v-for="tab in visibleTabs" :key="tab.id">
          <CNavLink
            role="button"
            tabindex="0"
            @click="handleTabClick(tab.id)"
            :active="tabPaneActiveKey === tab.id"            
            :class="tabPaneActiveKey === tab.id ? 'tab-active' : 'tab-inactive'"
          >
            {{ tab.name }}
          </CNavLink>
        </CNavItem>
      </CNav>
      
      <!-- Tab Contents -->
      <CTabContent class="mt-3">
        <div ref="tabContentRef" class="min-h-[500px] max-h-[none] overflow-visible">
          <CTabPane :visible="tabPaneActiveKey === 1">
            <div v-if="loadingTab === 1">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationPolicies v-else-if="loadedTabs.has(1)" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane v-show="showTab2" :visible="tabPaneActiveKey === 2">
            <div v-if="loadingTab === 2">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <AllEndorsements v-else-if="loadedTabs.has(2)" />
          </CTabPane>

          <CTabPane v-show="showTab3" :visible="tabPaneActiveKey === 3">
            <div v-if="loadingTab === 3">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationPaymentsHistory v-else-if="loadedTabs.has(3)" :appUid="applicationData.uid" />          
          </CTabPane>

          <CTabPane :visible="tabPaneActiveKey === 4">
            <div v-if="loadingTab === 4">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationDisbursements v-else-if="loadedTabs.has(4)" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane v-show="showTab5" :visible="tabPaneActiveKey === 5">
            <div v-if="loadingTab === 5">
              <GenericLoader loading-text="Getting Data..." />    
            </div>          
            <ApplicationFiles v-if="showFiles" :appUid="applicationData.uid" />
          </CTabPane>

          <CTabPane :visible="tabPaneActiveKey === 6">
            <div v-if="loadingTab === 6">
              <GenericLoader loading-text="Getting Data..." />
            </div>          
            <ApplicationNotes v-else-if="loadedTabs.has(6)" :appUid="applicationData.uid" />
          </CTabPane>
        </div>  
      </CTabContent>
    </div> 
    
    <!-- Accordion on mobile -->
    <div v-else class="accordion mt-3" id="accordionMobileTabs">
      <div class="accordion-item" v-for="tab in visibleTabs" :key="tab.id">
        <h2 class="accordion-header">
          <button
            class="accordion-button collapsed"
            type="button"
            data-bs-toggle="collapse"
            :data-bs-target="'#collapse' + tab.id"
            :aria-expanded="false"
            :aria-controls="'collapse' + tab.id"
            @click="handleTabClick(tab.id)"
          >
            {{ tab.name }}
          </button>
        </h2>
        <div
          :id="'collapse' + tab.id"
          class="accordion-collapse collapse"
          :data-bs-parent="'#accordionMobileTabs'"
        >
          <div 
            class="accordion-body"
            :style="loadingTab === tab.id ? 'min-height: 120px; padding-top: 1rem; padding-bottom: 1rem;' : ''"
          >
            <div v-if="loadingTab === tab.id">
              <GenericLoader loading-text="Getting Data..." />
            </div>            
            <component v-else-if="loadedTabs.has(tab.id)" :is="tab.component" :appUid="applicationData?.uid" />
          </div>
        </div>
      </div>
    </div>      
  </div>
</template>

<style scoped>
table thead th {
  font-size: 13px;
  font-weight: 500;
  color: #006269 !important;
}

.responsive-image {
  max-width: 30%;
  max-height: 100%;
}

.table-container {
  max-height: 175px;
  overflow-y: auto;
  overflow-x: auto;
}

.card-table {
  max-height: 212px;
}

.card-table table thead th {
  color: black !important;
  font-weight: 700;
}

.icon-large {
  font-size: 1.5rem;
}

.tab-active {
  background-color: #006269 !important;
  color: white !important;
  font-weight: 500;
  font-family: var(--secondary-font);
  font-size: 1.25rem;
  border-color: #006269 !important;
}

.tab-inactive {
  background-color: white !important;
  color: #006269 !important;
  font-weight: 500;
  font-family: var(--secondary-font);
  font-size: 1.25rem;
  border-color: #dee2e6 !important;
}

.card-tabs {
    --cui-card-spacer-y: 1rem;
    --cui-card-spacer-x: 1rem;
    --cui-card-title-spacer-y: 0.5rem;
    --cui-card-title-color: ;
    --cui-card-subtitle-color: ;  
    --cui-card-border-radius: var(--cui-border-radius);
    --cui-card-box-shadow: ;    
    --cui-card-cap-padding-y: 0.5rem;
    --cui-card-cap-padding-x: 1rem;    
    --cui-card-cap-color: ;
    --cui-card-height: ;
    --cui-card-color: ;
    --cui-card-bg: var(--cui-body-bg);
    --cui-card-img-overlay-padding: 1rem;
    --cui-card-group-margin: 0.75rem;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: var(--cui-card-height);
    color: var(--cui-body-color);
    word-wrap: break-word;
    background-color: var(--cui-card-bg);
    background-clip: border-box;
    border: var(--cui-card-border-width) solid var(--cui-card-border-color);
    border-radius: var(--cui-card-border-radius);
    margin-bottom: 3rem;
}

.tabs-scroll-container {
  min-height: 400px; 
  max-height: 700px; 
  overflow-y: auto;
  padding-right: 1rem;
}
.tab-active {
  background-color: #006269 !important;
  color: white !important;
  font-weight: 500;
  font-family: var(--secondary-font);
  font-size: 1.25rem;
  border-color: #006269 !important;
}

.tab-inactive {
  background-color: white !important;
  color: #006269 !important;
  font-weight: 500;
  font-family: var(--secondary-font);
  font-size: 1.25rem;
  border-color: #dee2e6 !important;
}

.card-tabs {
    --cui-card-spacer-y: 1rem;
    --cui-card-spacer-x: 1rem;
    --cui-card-title-spacer-y: 0.5rem;
    --cui-card-title-color: ;
    --cui-card-subtitle-color: ;  
    --cui-card-border-radius: var(--cui-border-radius);
    --cui-card-box-shadow: ;    
    --cui-card-cap-padding-y: 0.5rem;
    --cui-card-cap-padding-x: 1rem;    
    --cui-card-cap-color: ;
    --cui-card-height: ;
    --cui-card-color: ;
    --cui-card-bg: var(--cui-body-bg);
    --cui-card-img-overlay-padding: 1rem;
    --cui-card-group-margin: 0.75rem;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: var(--cui-card-height);
    color: var(--cui-body-color);
    word-wrap: break-word;
    background-color: var(--cui-card-bg);
    background-clip: border-box;
    border: var(--cui-card-border-width) solid var(--cui-card-border-color);
    border-radius: var(--cui-card-border-radius);
    margin-bottom: 3rem;
}

.tabs-scroll-container {
  min-height: 400px; 
  max-height: 700px; 
  overflow-y: auto;
  padding-right: 1rem;
}

@media (max-width: 576px) {
  .card-tabs {
    padding-left: 0 !important;
    padding-right: 0 !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
  }

  .accordion-body {
    padding-left: 0.8rem !important;
    padding-right: 0.8rem !important;
  }

  .card {
    border-radius: 0 !important; 
  }

  .next-steps {
    width: 100% !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    padding-left: .02rem !important;
    padding-right: .02rem !important;
  }

  .row {
    margin-left: 0 !important;
    margin-right: 0 !important;
  }
}


</style>
